/**
 * Database Initialization Script
 * Creates tables and seeds sample data
 */

const { sequelize, testConnection, syncDatabase } = require('./config/db');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
const Notice = require('./models/Notice');
const Certificate = require('./models/Certificate');
const Feedback = require('./models/Feedback');
const ChatbotLog = require('./models/ChatbotLog');
const bcrypt = require('bcryptjs');

const initializeDatabase = async () => {
  try {
    console.log('🔄 Initializing database...\n');

    // Test connection
    console.log('✓ Testing database connection...');
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Failed to connect to database');
    }

    // Sync all models
    console.log('✓ Syncing database schema...');
    await sequelize.sync({ alter: true });

    // Create sample admin user
    console.log('✓ Creating sample users...');
    let adminUser = await User.findOne({ where: { email: 'admin@municipal.gov.in' } });
    
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@municipal.gov.in',
        mobile: '9999999999',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      console.log('  → Admin user created (admin@municipal.gov.in / Admin@123)');
    }

    // Create sample citizen user
    let citizenUser = await User.findOne({ where: { email: 'citizen@example.com' } });
    if (!citizenUser) {
      const hashedPassword = await bcrypt.hash('Citizen@123', 10);
      citizenUser = await User.create({
        name: 'John Citizen',
        email: 'citizen@example.com',
        mobile: '9876543210',
        password: hashedPassword,
        role: 'citizen',
        isActive: true
      });
      console.log('  → Citizen user created (citizen@example.com / Citizen@123)');
    }

    // Create sample notices
    console.log('✓ Creating sample notices...');
    const noticeCount = await Notice.count();
    if (noticeCount === 0) {
      await Notice.create({
        title: 'Water Supply Maintenance',
        description: 'Water supply will be suspended on Jan 8-10 for pipeline maintenance',
        category: 'maintenance',
        priority: 'important',
        isActive: true,
        publishDate: new Date()
      });
      console.log('  → Sample notices created');
    }

    // Create sample complaint
    console.log('✓ Creating sample complaint...');
    const complaintCount = await Complaint.count();
    if (complaintCount === 0) {
      try {
        if (citizenUser && citizenUser.id) {
          await Complaint.create({
            userId: citizenUser.id,
            title: 'Pothole on Main Road',
            description: 'Large pothole in front of municipal office causing traffic issues',
            category: 'roads',
            priority: 'high',
            ward: 'Ward 5',
            location: 'Municipal Office Main Road',
            status: 'pending',
            attachments: []
          });
          console.log('  → Sample complaint created');
        } else {
          console.log('  ⚠ Skipping complaint (citizen user not available, user_id would be null)');
        }
      } catch (err) {
        console.log('  ⚠ Skipping complaint due to error:', err.message);
      }
    }

    console.log('\n✅ Database initialization completed successfully!\n');
    console.log('📝 Sample Credentials:');
    console.log('   Admin:  admin@municipal.gov.in / Admin@123');
    console.log('   Citizen: citizen@example.com / Citizen@123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    process.exit(1);
  }
};

// Run initialization
initializeDatabase();
