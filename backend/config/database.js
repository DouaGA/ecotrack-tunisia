const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'waste_management',
  process.env.DB_USER || 'postgres', 
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true
    }
  }
);

// Test de la connexion
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion PostgreSQL établie avec succès');
    
    // Activer l'extension PostGIS si elle n'existe pas
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis;');
    console.log('✅ Extension PostGIS activée');
    
  } catch (error) {
    console.error('❌ Impossible de se connecter à PostgreSQL:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };