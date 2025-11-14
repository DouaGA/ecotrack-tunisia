const Report = require('../models/Report');
const MunicipalData = require('../models/MunicipalData');

exports.getCombinedMapData = async (req, res) => {
  try {
    const { governorate, wasteType, showCitizenReports = true, showMunicipalData = true } = req.query;

    const filter = {};
    if (governorate) filter['location.governorate'] = governorate;
    if (wasteType) filter.wasteType = wasteType;

    const [citizenReports, municipalData] = await Promise.all([
      showCitizenReports === 'true' ? 
        Report.find({ 
          ...filter, 
          status: { $in: ['reported', 'verified', 'in-progress'] } 
        })
        .populate('reportedBy', 'name avatar')
        .lean() : [],
      
      showMunicipalData === 'true' ? 
        MunicipalData.find({ 
          ...filter, 
          status: { $in: ['active', 'scheduled', 'in-progress'] } 
        })
        .lean() : []
    ]);

    // Formater les données pour la carte
    const combinedData = {
      citizenReports: citizenReports.map(report => ({
        id: report._id,
        type: 'citizen',
        title: report.title,
        description: report.description,
        location: report.location,
        wasteType: report.wasteType,
        severity: report.severity,
        status: report.status,
        reportedBy: report.reportedBy,
        images: report.images,
        createdAt: report.createdAt,
        icon: getIconForReport(report)
      })),
      
      municipalData: municipalData.map(data => ({
        id: data._id,
        type: 'municipal',
        title: data.title,
        description: data.description,
        location: data.location,
        wasteType: data.wasteType,
        priority: data.priority,
        estimatedVolume: data.estimatedVolume,
        dataSource: data.dataSource,
        verificationScore: data.verificationScore,
        status: data.status,
        scheduledCleanup: data.scheduledCleanup,
        reportsCount: data.reportsCount,
        icon: getIconForMunicipalData(data)
      }))
    };

    res.json({
      success: true,
      data: combinedData,
      summary: {
        citizenReports: citizenReports.length,
        municipalData: municipalData.length,
        total: citizenReports.length + municipalData.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.importMunicipalData = async (req, res) => {
  try {
    const municipalData = req.body;
    
    const results = {
      imported: 0,
      updated: 0,
      errors: []
    };

    for (const data of municipalData) {
      try {
        // Vérifier si le point existe déjà
        const existingData = await MunicipalData.findOne({ 
          identifier: data.identifier 
        });

        if (existingData) {
          // Mettre à jour les données existantes
          await MunicipalData.findByIdAndUpdate(existingData._id, {
            ...data,
            updatedAt: new Date()
          });
          results.updated++;
        } else {
          // Créer nouvelle entrée
          await MunicipalData.create({
            ...data,
            createdBy: req.user.id
          });
          results.imported++;
        }
      } catch (error) {
        results.errors.push({
          identifier: data.identifier,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Import terminé: ${results.imported} nouveaux, ${results.updated} mis à jour`,
      results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Helper functions
function getIconForReport(report) {
  const baseIcons = {
    citizen: '📍',
    verified: '🔍',
    'in-progress': '🚧'
  };
  
  const severityIcons = {
    low: '🟢',
    medium: '🟡', 
    high: '🟠',
    critical: '🔴'
  };

  return severityIcons[report.severity] || baseIcons[report.status] || '📍';
}

function getIconForMunicipalData(data) {
  const priorityIcons = {
    low: '⚪',
    medium: '🟡',
    high: '🟠', 
    urgent: '🔴'
  };

  const sourceIcons = {
    municipal: '🏢',
    historical: '📊',
    satellite: '🛰️'
  };

  return priorityIcons[data.priority] || sourceIcons[data.dataSource] || '⚫';
}