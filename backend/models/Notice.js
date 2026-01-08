/**
 * Notice Model
 * Stores public notices published by admin
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Notice = sequelize.define('Notice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [5, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [10, 10000]
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: 'general',
    validate: {
      notEmpty: true
    },
    index: true
  },
  file: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  fileUrl: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  publishDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    index: true
  },
  expiryDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    index: true
  },
  priority: {
    type: DataTypes.ENUM('normal', 'important', 'urgent'),
    allowNull: false,
    defaultValue: 'normal',
    validate: {
      isIn: [['normal', 'important', 'urgent']]
    }
  },
  targetAudience: {
    type: DataTypes.ENUM('all', 'citizens', 'specific_ward'),
    allowNull: false,
    defaultValue: 'all',
    validate: {
      isIn: [['all', 'citizens', 'specific_ward']]
    }
  },
  targetWard: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'notices',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['is_active', 'publish_date']
    },
    {
      fields: ['category', 'is_active']
    }
  ]
});

module.exports = Notice;






