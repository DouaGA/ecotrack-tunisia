const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection } = require('./config/database');
const { syncModels } = require('./models/associations');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import des routes
const reportRoutes = require('./routes/reports');
const mapRoutes = require('./routes/map');
const authRoutes = require('./routes/auth');
const testDataRoutes = require('./routes/testData');

// Connexion à la base de données avec gestion d'erreur améliorée
const initializeDatabase = async () => {
  try {
    await testConnection();
    console.log('🔄 Synchronisation des modèles...');
    
    // Synchronisation des modèles
    await syncModels(false); // false pour ne pas forcer la recréation des tables
    
    // Vérifier si la base est vide et peupler avec des données de test
    const { User, Report, MunicipalData, Statistics } = require('./models/associations');
    const userCount = await User.count();
    
    if (userCount === 0) {
      console.log('🌱 Base vide - Insertion des données de test...');
      await seedInitialData();
    }
    
    console.log('✅ Base de données initialisée avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base de données:', error);
    process.exit(1);
  }
};

// Fonction pour insérer des données de test
async function seedInitialData() {
  try {
    const { User, Report, MunicipalData, Statistics, sequelize } = require('./models/associations');
    
    // 1. Créer un utilisateur admin
    const adminUser = await User.create({
      name: 'Admin Test',
      email: 'admin@ecotunisia.tn',
      password: 'password123',
      role: 'admin',
      governorate: 'Tunis',
      is_verified: true
    });

    // 2. Créer un signalement de test
    await Report.create({
      title: 'Déchets plastiques - Zone test',
      description: 'Accumulation de déchets plastiques dans la zone publique',
      location: { type: 'Point', coordinates: [10.1815, 36.8065] },
      address: 'Avenue Habib Bourguiba, Tunis',
      governorate: 'Tunis',
      waste_type: 'plastic',
      severity: 'medium',
      status: 'reported',
      reported_by: adminUser.id
    });

    // 3. Créer une donnée municipale de test
    await MunicipalData.create({
      identifier: 'MUN-TEST-001',
      title: 'Point de collecte municipal',
      description: 'Point de collecte officiel des déchets ménagers',
      location: { type: 'Point', coordinates: [10.1934, 36.8601] },
      governorate: 'Ariana',
      waste_type: 'mixed',
      estimated_volume: 'medium',
      priority: 'medium',
      data_source: 'municipal',
      status: 'active'
    });

    // 4. Créer des statistiques de test
    await Statistics.create({
      governorate: 'Tunis',
      total_reports: 5,
      resolved_reports: 2,
      pending_reports: 3,
      reports_by_type: {
        plastic: 2,
        organic: 1,
        electronic: 1,
        construction: 0,
        medical: 0,
        other: 1
      },
      reports_by_severity: {
        low: 1,
        medium: 3,
        high: 1,
        critical: 0
      }
    });

    console.log('✅ Données de test insérées avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de l\'insertion des données de test:', error);
  }
}

// Initialisation de la base de données
initializeDatabase();

// Routes
app.use('/api/reports', reportRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/test', testDataRoutes);

// Route de santé améliorée
app.get('/api/health', async (req, res) => {
  try {
    const { sequelize } = require('./config/database');
    const { User, Report, MunicipalData, Statistics } = require('./models/associations');
    
    // Test de connexion à la base
    await sequelize.authenticate();
    
    // Compteurs des données
    const userCount = await User.count();
    const reportCount = await Report.count();
    const municipalDataCount = await MunicipalData.count();
    const statisticsCount = await Statistics.count();
    
    res.json({ 
      status: 'OK', 
      message: 'Backend is running with PostgreSQL',
      database: {
        connection: 'Connected',
        stats: {
          users: userCount,
          reports: reportCount,
          municipal_data: municipalDataCount,
          statistics: statisticsCount
        }
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'Error', 
      message: 'Database connection failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Route racine
app.get('/', (req, res) => {
  res.json({
    message: '🚀 EcoTunisia Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      reports: '/api/reports',
      map: '/api/map',
      test: '/api/test'
    },
    documentation: 'https://github.com/ecotunisia/backend'
  });
});

// Gestion des routes non trouvées
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Gestion globale des erreurs
app.use((error, req, res, next) => {
  console.error('🚨 Erreur globale:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('🚀 Server running on port ' + PORT);
  console.log('📍 Health check: http://localhost:' + PORT + '/api/health');
  console.log('📍 API Root: http://localhost:' + PORT + '/');
  console.log('📍 Test data: http://localhost:' + PORT + '/api/test/users');
  console.log('🌍 Environment: ' + (process.env.NODE_ENV || 'development'));
});

module.exports = app;