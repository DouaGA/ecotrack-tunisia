const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MunicipalData = sequelize.define('MunicipalData', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  identifier: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Champ géospatial PostGIS
  location: {
    type: DataTypes.GEOMETRY('POINT', 4326),
    allowNull: false
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  governorate: {
    type: DataTypes.STRING,
    allowNull: false
  },
  delegation: {
    type: DataTypes.STRING,
    allowNull: true
  },
  municipality: {
    type: DataTypes.STRING,
    allowNull: true
  },
  waste_type: {
    type: DataTypes.ENUM('plastic', 'organic', 'electronic', 'construction', 'medical', 'mixed', 'other'),
    allowNull: false
  },
  estimated_volume: {
    type: DataTypes.ENUM('small', 'medium', 'large', 'critical'),
    defaultValue: 'medium'
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    defaultValue: 'medium'
  },
  data_source: {
    type: DataTypes.ENUM('citizen', 'municipal', 'historical', 'satellite'),
    defaultValue: 'municipal'
  },
  source_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  last_verified: {
    type: DataTypes.DATE,
    allowNull: true
  },
  verification_score: {
    type: DataTypes.INTEGER,
    defaultValue: 80,
    validate: {
      min: 0,
      max: 100
    }
  },
  status: {
    type: DataTypes.ENUM('active', 'scheduled', 'in-progress', 'cleaned', 'monitoring'),
    defaultValue: 'active'
  },
  scheduled_cleanup: {
    type: DataTypes.DATE,
    allowNull: true
  },
  assigned_team: {
    type: DataTypes.STRING,
    allowNull: true
  },
  reports_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  last_report_date: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'municipal_data',
  indexes: [
    {
      fields: ['governorate', 'status']
    },
    {
      fields: ['data_source']
    },
    // Index spatial
    {
      fields: ['location'],
      using: 'GIST'
    }
  ]
});

module.exports = MunicipalData;