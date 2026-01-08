/**
 * Database Backup Script
 * Creates daily backups of the database
 * Can be run manually or scheduled via cron
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 5432;
const DB_NAME = process.env.DB_NAME || 'municipal_db';
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_DIALECT = process.env.DB_DIALECT || 'postgres';

const BACKUP_DIR = path.join(__dirname, 'backups');
const DATE_FORMAT = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];

/**
 * Create backup directory if it doesn't exist
 */
const ensureBackupDir = () => {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    console.log('✅ Created backup directory:', BACKUP_DIR);
  }
};

/**
 * Backup PostgreSQL database
 */
const backupPostgreSQL = () => {
  return new Promise((resolve, reject) => {
    const backupFile = path.join(BACKUP_DIR, `backup-${DB_NAME}-${DATE_FORMAT}.sql`);
    
    // Set PGPASSWORD environment variable for non-interactive backup
    const env = { ...process.env, PGPASSWORD: DB_PASSWORD };
    
    const command = `pg_dump -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -F c -f "${backupFile}"`;
    
    console.log('🔄 Starting PostgreSQL backup...');
    console.log(`📁 Backup file: ${backupFile}`);
    
    exec(command, { env }, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Backup error:', error.message);
        return reject(error);
      }
      
      if (stderr && !stderr.includes('WARNING')) {
        console.error('❌ Backup stderr:', stderr);
        return reject(new Error(stderr));
      }
      
      console.log('✅ Backup completed successfully!');
      console.log(`📁 Backup saved to: ${backupFile}`);
      
      // Get file size
      const stats = fs.statSync(backupFile);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📊 Backup size: ${fileSizeMB} MB`);
      
      resolve(backupFile);
    });
  });
};

/**
 * Backup MySQL database
 */
const backupMySQL = () => {
  return new Promise((resolve, reject) => {
    const backupFile = path.join(BACKUP_DIR, `backup-${DB_NAME}-${DATE_FORMAT}.sql`);
    
    const command = `mysqldump -h ${DB_HOST} -P ${DB_PORT} -u ${DB_USER} -p${DB_PASSWORD} ${DB_NAME} > "${backupFile}"`;
    
    console.log('🔄 Starting MySQL backup...');
    console.log(`📁 Backup file: ${backupFile}`);
    
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Backup error:', error.message);
        return reject(error);
      }
      
      if (stderr && !stderr.includes('Warning')) {
        console.error('❌ Backup stderr:', stderr);
        return reject(new Error(stderr));
      }
      
      console.log('✅ Backup completed successfully!');
      console.log(`📁 Backup saved to: ${backupFile}`);
      
      // Get file size
      const stats = fs.statSync(backupFile);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📊 Backup size: ${fileSizeMB} MB`);
      
      resolve(backupFile);
    });
  });
};

/**
 * Clean old backups (keep only last 30 days)
 */
const cleanOldBackups = () => {
  try {
    const files = fs.readdirSync(BACKUP_DIR);
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    let deletedCount = 0;
    
    files.forEach(file => {
      const filePath = path.join(BACKUP_DIR, file);
      const stats = fs.statSync(filePath);
      
      if (stats.mtimeMs < thirtyDaysAgo) {
        fs.unlinkSync(filePath);
        deletedCount++;
        console.log(`🗑️  Deleted old backup: ${file}`);
      }
    });
    
    if (deletedCount > 0) {
      console.log(`✅ Cleaned ${deletedCount} old backup(s)`);
    } else {
      console.log('✅ No old backups to clean');
    }
  } catch (error) {
    console.error('⚠️  Error cleaning old backups:', error.message);
  }
};

/**
 * Main backup function
 */
const runBackup = async () => {
  try {
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔄 Starting Database Backup');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`📊 Database: ${DB_DIALECT}`);
    console.log(`🏠 Host: ${DB_HOST}:${DB_PORT}`);
    console.log(`📦 Database: ${DB_NAME}`);
    console.log('═══════════════════════════════════════════════════════');
    
    // Ensure backup directory exists
    ensureBackupDir();
    
    // Perform backup based on database type
    let backupFile;
    if (DB_DIALECT === 'postgres') {
      backupFile = await backupPostgreSQL();
    } else if (DB_DIALECT === 'mysql') {
      backupFile = await backupMySQL();
    } else {
      throw new Error(`Unsupported database dialect: ${DB_DIALECT}`);
    }
    
    // Clean old backups
    cleanOldBackups();
    
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ Backup process completed successfully!');
    console.log('═══════════════════════════════════════════════════════');
    
    return backupFile;
  } catch (error) {
    console.error('═══════════════════════════════════════════════════════');
    console.error('❌ Backup failed:', error.message);
    console.error('═══════════════════════════════════════════════════════');
    process.exit(1);
  }
};

// Run backup if script is executed directly
if (require.main === module) {
  runBackup();
}

module.exports = { runBackup };






