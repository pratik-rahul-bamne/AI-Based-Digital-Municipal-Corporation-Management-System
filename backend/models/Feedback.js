/**
 * Feedback Model
 * Stores citizen feedback and survey responses
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Feedback = sequelize.define('Feedback', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true, // Allow anonymous feedback
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
    index: true
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5,
      isInt: true
    },
    index: true
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      len: [0, 2000]
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
    defaultValue: 'general',
    index: true
  },
  serviceType: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  isAnonymous: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  citizenName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  citizenEmail: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  citizenMobile: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  isReviewed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  adminResponse: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'feedback',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id', 'created_at']
    },
    {
      fields: ['rating', 'category']
    },
    {
      fields: ['is_reviewed']
    }
  ]
});

// Define associations
Feedback.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(Feedback, {
  foreignKey: 'userId',
  as: 'feedback'
});

module.exports = Feedback;






