const User = require('./User');
const Report = require('./Report');
const MunicipalData = require('./MunicipalData');
const Statistics = require('./Statistics');

// Relations
User.hasMany(Report, {
  foreignKey: 'reported_by',
  as: 'reports'
});

Report.belongsTo(User, {
  foreignKey: 'reported_by',
  as: 'reportedBy'
});

Report.belongsTo(User, {
  foreignKey: 'verified_by',
  as: 'verifiedBy'
});

Report.belongsTo(User, {
  foreignKey: 'assigned_to',
  as: 'assignedTo'
});

MunicipalData.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'createdBy'
});

// Synchronisation des modèles
const syncModels = async (force = false) => {
  try {
    await User.sync({ force });
    await Report.sync({ force });
    await MunicipalData.sync({ force });
    await Statistics.sync({ force });
    
    console.log('✅ Modèles PostgreSQL synchronisés');
  } catch (error) {
    console.error('❌ Erreur synchronisation modèles:', error);
    throw error;
  }
};

module.exports = {
  User,
  Report,
  MunicipalData,
  Statistics,
  syncModels
};