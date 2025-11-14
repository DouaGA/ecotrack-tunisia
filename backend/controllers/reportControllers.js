const { Report, User, sequelize } = require('../models/associations');
const { ValidationError, Op } = require('sequelize');
const { validationResult } = require('express-validator');

exports.createReport = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await transaction.rollback();
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, wasteType, severity, location, address, governorate, delegation } = req.body;

    // Convertir les coordonnées en format PostGIS
    const locationPoint = {
      type: 'Point',
      coordinates: [location.lng, location.lat] // [longitude, latitude]
    };

    const report = await Report.create({
      title,
      description,
      waste_type: wasteType,
      severity: severity || 'medium',
      location: locationPoint,
      address,
      governorate,
      delegation,
      reported_by: req.user.id,
      images: req.files ? req.files.map(file => ({
        url: `/uploads/${file.filename}`,
        filename: file.filename,
        originalname: file.originalname
      })) : []
    }, { transaction });

    await transaction.commit();
    
    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    await transaction.rollback();
    
    if (error instanceof ValidationError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(err => err.message)
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getReports = async (req, res) => {
  try {
    const {
      governorate,
      wasteType,
      severity,
      status,
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const where = {};
    if (governorate) where.governorate = governorate;
    if (wasteType) where.waste_type = wasteType;
    if (severity) where.severity = severity;
    if (status) where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows: reports } = await Report.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'reportedBy',
        attributes: ['id', 'name', 'avatar', 'governorate']
      }],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: reports,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(count / limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};