const { sequelize } = require('../config/database');

async function debugDatabase() {
  try {
    console.log('🔍 Début du diagnostic de la base de données...');
    
    // 1. Test de connexion
    await sequelize.authenticate();
    console.log('✅ Connexion PostgreSQL OK');
    
    // 2. Lister toutes les tables
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📊 Tables dans la base:');
    tables.forEach(table => {
      console.log(`   - ${table.table_name}`);
    });
    
    // 3. Compter les lignes dans chaque table
    for (const table of tables) {
      const tableName = table.table_name;
      const [count] = await sequelize.query(`SELECT COUNT(*) FROM "${tableName}"`);
      console.log(`   ${tableName}: ${count[0].count} lignes`);
    }
    
    // 4. Vérifier la structure des tables importantes
    if (tables.some(t => t.table_name === 'users')) {
      const [users] = await sequelize.query('SELECT * FROM users LIMIT 1');
      console.log('👤 Structure users:', users.length > 0 ? 'Avec données' : 'Vide');
    }
    
  } catch (error) {
    console.error('❌ Erreur de diagnostic:', error);
  } finally {
    await sequelize.close();
  }
}

debugDatabase();