const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Statistics = sequelize.define('Statistics', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  governorate: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  total_reports: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  resolved_reports: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  pending_reports: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  // Stockage des statistiques détaillées en JSONB
  reports_by_type: {
    type: DataTypes.JSONB,
    defaultValue: {
      plastic: 0,
      organic: 0,
      electronic: 0,
      construction: 0,
      medical: 0,
      other: 0
    }
  },
  reports_by_severity: {
    type: DataTypes.JSONB,
    defaultValue: {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0
    }
  },
  last_updated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'statistics',
  indexes: [
    {
      fields: ['governorate']
    }
  ]
});

module.exports = Statistics;