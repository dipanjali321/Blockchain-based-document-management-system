const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  verifierWallet: {
    type: String,
    required: true
  },
  result: {
    type: String,
    enum: ['VERIFIED', 'REJECTED'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  blockchainTx: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Verification', verificationSchema);
