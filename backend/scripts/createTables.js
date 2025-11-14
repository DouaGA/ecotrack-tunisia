const { sequelize } = require('../config/database');

async function createTables() {
  try {
    console.log('🗃️  Création des tables...');
    
    // Synchronisation FORCÉE
    await sequelize.sync({ force: true });
    
    console.log('✅ Tables créées avec succès !');
    
    // Vérification
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📋 Tables disponibles:');
    tables.forEach(table => {
      console.log(`   ✓ ${table.table_name}`);
    });
    
  } catch (error) {
    console.error('❌ Erreur création tables:', error);
  } finally {
    await sequelize.close();
  }
}

createTables();