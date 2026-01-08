/**
 * Certificate Model
 * Stores certificate requests (birth/death certificates)
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Certificate = sequelize.define('Certificate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
    index: true
  },
  type: {
    type: DataTypes.ENUM('birth', 'death'),
    allowNull: false,
    validate: {
      isIn: [['birth', 'death']]
    },
    index: true
  },
  applicantName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  applicantRelation: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  personName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  dateOfEvent: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  placeOfEvent: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  fatherName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  motherName: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  documents: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('pending', 'under_review', 'approved', 'rejected', 'issued'),
    allowNull: false,
    defaultValue: 'pending',
    validate: {
      isIn: [['pending', 'under_review', 'approved', 'rejected', 'issued']]
    },
    index: true
  },
  adminNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  certificateNumber: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true
  },
  issuedDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  certificateFile: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  certificateFileUrl: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  tableName: 'certificates',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id', 'status']
    },
    {
      fields: ['type', 'status']
    },
    {
      fields: ['certificate_number']
    }
  ]
});

// Define associations
Certificate.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

User.hasMany(Certificate, {
  foreignKey: 'userId',
  as: 'certificates'
});

module.exports = Certificate;






