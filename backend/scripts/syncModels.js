const { syncModels } = require('../models/associations');

async function initializeDatabase() {
  try {
    console.log('🔄 Synchronisation des modèles avec la base de données...');
    await syncModels(false); // false pour ne pas supprimer les données existantes
    console.log('✅ Base de données initialisée avec succès');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

initializeDatabase();