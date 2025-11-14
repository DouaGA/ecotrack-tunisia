const { sequelize } = require('../config/database');

async function seedSimple() {
  try {
    console.log('🌱 SEED ULTRA SIMPLE...');
    
    // 1. Vider les tables d'abord
    console.log('🧹 Nettoyage des tables...');
    await sequelize.query('DELETE FROM users;');
    await sequelize.query('DELETE FROM reports;');
    await sequelize.query('DELETE FROM municipal_data;');
    await sequelize.query('DELETE FROM statistics;');
    
    // 2. Insérer UN utilisateur simple
    console.log('👤 Insertion utilisateur...');
    await sequelize.query(`
      INSERT INTO users (id, name, email, password, role, governorate, is_verified, created_at, updated_at) 
      VALUES (
        '550e8400-e29b-41d4-a716-446655440000',
        'Test User', 
        'test@ecotunisia.tn', 
        '$2a$12$LQv3c1yqBWVHxkd0g6f7Ou6u8yrR7QuLUXV5X6Hj99FsZ4ZzQ8QaK', -- password = 'password'
        'citizen', 
        'Tunis', 
        true, 
        NOW(), 
        NOW()
      );
    `);
    
    // 3. Insérer UN signalement simple
    console.log('📝 Insertion signalement...');
    await sequelize.query(`
      INSERT INTO reports (id, title, description, location, address, governorate, waste_type, severity, status, reported_by, created_at, updated_at) 
      VALUES (
        '660e8400-e29b-41d4-a716-446655440000',
        'Déchets plastiques Test', 
        'Description de test pour les déchets plastiques', 
        ST_GeomFromText('POINT(10.1815 36.8065)', 4326),
        'Avenue Habib Bourguiba, Tunis', 
        'Tunis', 
        'plastic', 
        'medium', 
        'reported', 
        '550e8400-e29b-41d4-a716-446655440000',
        NOW(), 
        NOW()
      );
    `);
    
    // 4. Insérer UNE donnée municipale simple
    console.log('🏢 Insertion donnée municipale...');
    await sequelize.query(`
      INSERT INTO municipal_data (id, identifier, title, description, location, governorate, waste_type, estimated_volume, priority, data_source, status, created_at, updated_at) 
      VALUES (
        '770e8400-e29b-41d4-a716-446655440000',
        'TEST-001', 
        'Point de test municipal', 
        'Description de test', 
        ST_GeomFromText('POINT(10.1934 36.8601)', 4326),
        'Ariana', 
        'mixed', 
        'medium', 
        'medium', 
        'municipal', 
        'active',
        NOW(), 
        NOW()
      );
    `);
    
    // 5. Insérer UNE statistique simple
    console.log('📊 Insertion statistique...');
    await sequelize.query(`
      INSERT INTO statistics (id, governorate, total_reports, resolved_reports, pending_reports, reports_by_type, reports_by_severity, created_at, updated_at) 
      VALUES (
        '880e8400-e29b-41d4-a716-446655440000',
        'Tunis', 
        25, 
        15, 
        10, 
        '{"plastic": 10, "organic": 5, "electronic": 3, "construction": 4, "medical": 1, "other": 2}',
        '{"low": 5, "medium": 15, "high": 4, "critical": 1}',
        NOW(), 
        NOW()
      );
    `);
    
    console.log('🎉 DONNÉES INSÉRÉES AVEC SUCCÈS !');
    
    // Vérification finale
    const [users] = await sequelize.query('SELECT COUNT(*) FROM users');
    const [reports] = await sequelize.query('SELECT COUNT(*) FROM reports');
    const [municipal] = await sequelize.query('SELECT COUNT(*) FROM municipal_data');
    const [stats] = await sequelize.query('SELECT COUNT(*) FROM statistics');
    
    console.log('📋 VÉRIFICATION FINALE:');
    console.log(`   👥 Users: ${users[0].count}`);
    console.log(`   📝 Reports: ${reports[0].count}`);
    console.log(`   🏢 Municipal Data: ${municipal[0].count}`);
    console.log(`   📊 Statistics: ${stats[0].count}`);
    
  } catch (error) {
    console.error('❌ ERREUR CRITIQUE:', error);
  } finally {
    await sequelize.close();
  }
}

seedSimple();