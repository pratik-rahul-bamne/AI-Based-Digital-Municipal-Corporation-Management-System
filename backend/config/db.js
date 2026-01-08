/**
 * Database Configuration
 * Connects to PostgreSQL/MySQL/SQLite using Sequelize ORM
 */

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Determine database dialect
const dialect = process.env.DB_DIALECT || 'sqlite'; // Default to SQLite for development

// Database connection configuration
let sequelize;

if (dialect === 'sqlite') {
  // SQLite configuration (no server required - perfect for development)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: false
    }
  });
} else {
  // PostgreSQL or MySQL configuration
  sequelize = new Sequelize(
    process.env.DB_NAME || 'municipal_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || (dialect === 'mysql' ? 3306 : 5432),
      dialect: dialect, // 'postgres' or 'mysql'
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: false
      }
    }
  );
}

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    return false;
  }
};

// Sync database models (use with caution in production)
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force: force });
    console.log('✅ Database synchronized successfully.');
    return true;
  } catch (error) {
    console.error('❌ Error synchronizing database:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection,
  syncDatabase
};

