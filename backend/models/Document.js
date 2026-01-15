const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  documentHash: {
    type: String,
    required: true,
    unique: true
  },
  fileHash: {
    type: String,
    required: true,
    unique: true
  },
  ipfsCid: {
    type: String,
    required: true
  },
  ownerWallet: {
    type: String,
    required: true,
    ref: 'User'
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'VERIFIED', 'REJECTED'],
    default: 'PENDING'
  },
  verifiedBy: {
    type: String,
    default: null
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  sharedWith: [{
    walletAddress: String,
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  verificationHistory: [{
    verifiedBy: String,
    verifiedAt: Date,
    result: String,
    blockchainTx: String
  }],
  blockchainTx: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Document', documentSchema);
