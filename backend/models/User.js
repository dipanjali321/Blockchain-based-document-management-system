const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  role: {
    type: String,
    enum: ['student', 'verifier', 'admin', null],
    default: null
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'PENDING', 'DISABLED', 'REMOVED'],
    default: 'ACTIVE'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'PENDING', 'DISABLED', 'REMOVED'],
    default: 'ACTIVE'
  },
  profile: {
    name: String,
    email: String,
    avatar: String
  },
  settings: {
    notifications: {
      type: Boolean,
      default: true
    },
    emailAlerts: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
