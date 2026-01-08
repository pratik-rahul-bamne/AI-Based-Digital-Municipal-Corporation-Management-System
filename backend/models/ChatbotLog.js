/**
 * ChatbotLog Model
 * Stores AI chatbot interactions and conversations
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const ChatbotLog = sequelize.define('ChatbotLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true, // Allow anonymous chatbot usage
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
    index: true
  },
  sessionId: {
    type: DataTypes.STRING(100),
    allowNull: false,
    index: true
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
    index: true
  },
  intent: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  confidence: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 1
    }
  },
  isHelpful: {
    type: DataTypes.BOOLEAN,
    allowNull: true
  },
  userRating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  ipAddress: {
    type: DataTypes.STRING(45),
    allowNull: true
  },
  userAgent: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  tableName: 'chatbot_logs',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id', 'created_at']
    },
    {
      fields: ['session_id', 'created_at']
    },
    {
      fields: ['category', 'created_at']
    }
  ]
});

// Define associations
ChatbotLog.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(ChatbotLog, {
  foreignKey: 'userId',
  as: 'chatbotLogs'
});

module.exports = ChatbotLog;






