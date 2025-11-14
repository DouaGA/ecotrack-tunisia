const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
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
  // Images stockées comme JSONB pour plus de flexibilité
  images: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  waste_type: {
    type: DataTypes.ENUM('plastic', 'organic', 'electronic', 'construction', 'medical', 'other'),
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  status: {
    type: DataTypes.ENUM('reported', 'verified', 'in-progress', 'resolved', 'rejected'),
    defaultValue: 'reported'
  },
  reported_by: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'reports',
  indexes: [
    {
      fields: ['governorate', 'status']
    },
    {
      fields: ['created_at']
    },
    // Index spatial pour les requêtes géographiques
    {
      fields: ['location'],
      using: 'GIST'
    }
  ]
});

module.exports = Report;