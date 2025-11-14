const { sequelize } = require('../config/database');
const { syncModels } = require('../models/associations');

async function initializeDatabase() {
  try {
    console.log('🔄 FORÇAGE de la création des tables...');
    
    // Force la synchronisation (recrée les tables)
    await syncModels(true); // true = FORCE la recréation
    
    console.log('✅ Tables créées avec succès !');
    
    // Vérification
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('📋 Tables disponibles:');
    tables.forEach(table => {
      console.log(`   ✓ ${table.table_name}`);
    });
    
  } catch (error) {
    console.error('❌ Erreur critique:', error);
    process.exit(1);
  }
}

initializeDatabase();