/**
 * Database Migration Helper
 * Run pending migrations and handle schema changes
 */

const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/db');

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');

/**
 * Ensure migrations table exists
 */
async function ensureMigrationsTable() {
  try {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS SequelizeMeta (
        name VARCHAR(255) PRIMARY KEY,
        executedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (err) {
    console.error('Failed to create migrations table:', err);
  }
}

/**
 * Get list of executed migrations
 */
async function getExecutedMigrations() {
  try {
    const results = await sequelize.query('SELECT name FROM SequelizeMeta ORDER BY executedAt');
    return results[0].map(r => r.name);
  } catch (err) {
    return [];
  }
}

/**
 * Get list of pending migrations
 */
async function getPendingMigrations() {
  const executed = await getExecutedMigrations();
  const files = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.js')).sort();
  return files.filter(f => !executed.includes(f));
}

/**
 * Run a single migration
 */
async function runMigration(filename) {
  try {
    const migration = require(path.join(MIGRATIONS_DIR, filename));
    console.log(`Running migration: ${filename}`);
    await migration.up(sequelize.queryInterface, sequelize.Sequelize);
    await sequelize.query(`INSERT INTO SequelizeMeta (name) VALUES (?)`, {
      replacements: [filename]
    });
    console.log(`✓ Migration completed: ${filename}`);
  } catch (err) {
    console.error(`✗ Migration failed: ${filename}`, err.message);
    throw err;
  }
}

/**
 * Run all pending migrations
 */
async function runAllMigrations() {
  try {
    await ensureMigrationsTable();
    const pending = await getPendingMigrations();
    
    if (pending.length === 0) {
      console.log('✓ No pending migrations');
      return;
    }

    console.log(`Found ${pending.length} pending migration(s)`);
    for (const filename of pending) {
      await runMigration(filename);
    }
    console.log('✓ All migrations completed');
  } catch (err) {
    console.error('Migration error:', err);
    throw err;
  }
}

module.exports = {
  runMigration,
  runAllMigrations,
  getPendingMigrations,
  getExecutedMigrations
};
