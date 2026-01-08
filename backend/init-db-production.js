/**
 * Database Initialization Script
 * Creates all tables, indexes, and seed data for production deployment
 * 
 * Usage: node init-db.js
 */

const { sequelize } = require('./config/db');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
const Notice = require('./models/Notice');
const Certificate = require('./models/Certificate');
const Feedback = require('./models/Feedback');
const ChatbotLog = require('./models/ChatbotLog');
const bcrypt = require('bcryptjs');

const fs = require('fs');
const path = require('path');

// Ensure upload directories exist
const uploadDirs = [
  'uploads',
  'uploads/notices',
  'uploads/certificates',
  'uploads/certificates/issued',
  'logs',
  'data'
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

/**
 * Initialize database and create seed data
 */
const initializeDatabase = async () => {
  try {
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🗄️  DATABASE INITIALIZATION - SMART MUNICIPAL SYSTEM');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Test connection
    console.log('🔄 Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful\n');

    // Sync all models (create tables if they don't exist)
    console.log('🔄 Creating database tables...');
    // Use alter: false to avoid foreign key constraint issues in SQLite
    // Tables will be created if they don't exist, but not modified if they do
    await sequelize.sync({ alter: false, force: false });
    console.log('✅ All tables synchronized\n');

    // Create admin user if not exists
    console.log('🔄 Setting up admin user...');
    const adminUser = await User.findOne({ where: { email: 'admin@municipal.local' } });
    
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('admin@123', 10);
      await User.create({
        name: 'System Administrator',
        email: 'admin@municipal.local',
        mobile: '+919999999999',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      console.log('✅ Admin user created');
      console.log('   Email: admin@municipal.local');
      console.log('   Password: admin@123');
      console.log('   ⚠️  CHANGE THIS PASSWORD IMMEDIATELY IN PRODUCTION!\n');
    } else {
      console.log('✅ Admin user already exists\n');
    }

    // Create demo citizen user
    console.log('🔄 Setting up demo citizen user...');
    const citizenUser = await User.findOne({ where: { email: 'citizen@municipal.local' } });
    
    if (!citizenUser) {
      const hashedPassword = await bcrypt.hash('citizen@123', 10);
      await User.create({
        name: 'Demo Citizen',
        email: 'citizen@municipal.local',
        mobile: '+919876543210',
        password: hashedPassword,
        role: 'citizen',
        isActive: true
      });
      console.log('✅ Demo citizen user created');
      console.log('   Email: citizen@municipal.local');
      console.log('   Password: citizen@123\n');
    } else {
      console.log('✅ Demo citizen user already exists\n');
    }

    // Create sample notices
    console.log('🔄 Creating sample notices...');
    const noticeCount = await Notice.count();
    
    if (noticeCount === 0) {
      const sampleNotices = [
        {
          title: 'Water Supply Maintenance',
          description: 'Water supply will be temporarily suspended on weekends for pipeline maintenance in zones 1-3.',
          category: 'water_supply',
          priority: 'important',
          targetAudience: 'all',
          isActive: true,
          publishDate: new Date()
        },
        {
          title: 'New Municipal Services Portal',
          description: 'The Smart Municipal Portal is now live! Citizens can now apply for certificates, register complaints, and track their status online.',
          category: 'general',
          priority: 'important',
          targetAudience: 'all',
          isActive: true,
          publishDate: new Date()
        },
        {
          title: 'Property Tax Payment Deadline',
          description: 'Property tax for the fiscal year 2024-25 must be paid by December 31st. Penalty will be applicable for late payment.',
          category: 'tax',
          priority: 'urgent',
          targetAudience: 'all',
          isActive: true,
          publishDate: new Date()
        },
        {
          title: 'Garbage Collection Schedule',
          description: 'Garbage collection will be carried out on alternate days. Please keep waste ready outside your premises.',
          category: 'sanitation',
          priority: 'normal',
          targetAudience: 'all',
          isActive: true,
          publishDate: new Date()
        }
      ];

      await Notice.bulkCreate(sampleNotices);
      console.log(`✅ Created ${sampleNotices.length} sample notices\n`);
    } else {
      console.log(`✅ Notices already exist (${noticeCount} found)\n`);
    }

    // Create sample complaints (for analytics)
    console.log('🔄 Creating sample complaints for analytics...');
    const complaintCount = await Complaint.count();
    
    if (complaintCount === 0 && citizenUser) {
      const sampleComplaints = [
        {
          userId: citizenUser.id,
          category: 'water_supply',
          title: 'Low Water Pressure in Ward 5',
          description: 'Water pressure is very low in my area. Need immediate attention.',
          ward: '5',
          location: 'Main Street, Ward 5',
          status: 'pending',
          priority: 'high'
        },
        {
          userId: citizenUser.id,
          category: 'sanitation',
          title: 'Overflowing Garbage Bins',
          description: 'Garbage bins at the community center are overflowing for 3 days.',
          ward: '3',
          location: 'Community Center, Ward 3',
          status: 'in_progress',
          priority: 'high'
        },
        {
          userId: citizenUser.id,
          category: 'road',
          title: 'Pothole on Main Road',
          description: 'Large pothole has developed on main road causing accidents.',
          ward: '2',
          location: 'Main Road, Ward 2',
          status: 'pending',
          priority: 'medium'
        }
      ];

      await Complaint.bulkCreate(sampleComplaints);
      console.log(`✅ Created ${sampleComplaints.length} sample complaints\n`);
    } else {
      console.log(`✅ Complaints already exist (${complaintCount} found)\n`);
    }

    // Print summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ DATABASE INITIALIZATION COMPLETE');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('📊 Database Summary:');
    console.log(`   Users: ${await User.count()}`);
    console.log(`   Complaints: ${await Complaint.count()}`);
    console.log(`   Notices: ${await Notice.count()}`);
    console.log(`   Certificates: ${await Certificate.count()}`);
    console.log(`   Feedback: ${await Feedback.count()}`);
    console.log(`   Chatbot Logs: ${await ChatbotLog.count()}`);

    console.log('\n🔐 Test Accounts:');
    console.log('   Admin:  admin@municipal.local / admin@123');
    console.log('   Citizen: citizen@municipal.local / citizen@123');

    console.log('\n⚠️  IMPORTANT: Change default passwords in production!');
    console.log('═══════════════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

// Run initialization
initializeDatabase();
