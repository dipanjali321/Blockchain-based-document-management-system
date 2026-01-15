const Document = require('../models/Document');
const hashService = require('../utils/hash');
const blockchainService = require('../blockchain/contract');
const AuditLog = require('../models/AuditLog');

class VerifierService {
  // Verify document
  async verifyDocument(documentData, verifierWallet) {
    try {
      // Generate hash of uploaded document
      const fileBuffer = Buffer.from(documentData.fileBuffer, 'base64');
      const fileHash = hashService.generateSHA256(fileBuffer);

      let document = null;
      
      // Find document by ID if provided
      if (documentData.documentId) {
        document = await Document.findById(documentData.documentId);
      } else {
        // Find document by hash if no ID provided
        document = await Document.findOne({ fileHash });
      }

      if (!document) {
        throw new Error('Document not found in system');
      }

      // Check if verifier has access
      const hasAccess = document.owner === verifierWallet || 
                       document.sharedWith.some(share => share.walletAddress === verifierWallet);

      if (!hasAccess) {
        throw new Error('Access denied: You do not have permission to verify this document');
      }

      // Verify against blockchain
      let blockchainResult = null;
      try {
        blockchainResult = await blockchainService.verifyDocumentHash(fileHash);
      } catch (error) {
        console.error('Blockchain verification error:', error);
      }

      // Determine verification result
      let verificationResult = 'Invalid';
      if (blockchainResult && blockchainResult.exists) {
        verificationResult = 'Authentic';
      }

      // Add to verification history
      document.verificationHistory.push({
        verifiedBy: verifierWallet,
        verifiedAt: new Date(),
        result: verificationResult,
        blockchainTx: blockchainResult ? blockchainResult.transactionHash : null
      });

      // Update document status
      document.status = verificationResult === 'Authentic' ? 'verified' : 'rejected';
      await document.save();

      // Log verification event
      await AuditLog.create({
        user: verifierWallet,
        action: 'DOCUMENT_VERIFIED',
        resource: 'document',
        details: {
          documentId: document._id,
          fileHash,
          result: verificationResult,
          blockchainTx: blockchainResult ? blockchainResult.transactionHash : null
        }
      });

      return {
        success: true,
        verification: {
          status: verificationResult,
          documentId: document._id,
          title: document.title,
          owner: document.owner,
          verifiedAt: new Date(),
          blockchainTx: blockchainResult ? blockchainResult.transactionHash : null
        }
      };
    } catch (error) {
      console.error('Document verification error:', error);
      throw error;
    }
  }

  // Get verification history
  async getVerificationHistory(verifierWallet) {
    try {
      const documents = await Document.find({
        'verificationHistory.verifiedBy': verifierWallet
      })
      .select('-fileHash')
      .sort({ createdAt: -1 });

      const history = [];
      
      documents.forEach(doc => {
        doc.verificationHistory.forEach(verification => {
          if (verification.verifiedBy === verifierWallet) {
            history.push({
              documentId: doc._id,
              title: doc.title,
              fileHash: doc.fileHash,
              verifiedAt: verification.verifiedAt,
              result: verification.result,
              blockchainTx: verification.blockchainTx
            });
          }
        });
      });

      return {
        success: true,
        history
      };
    } catch (error) {
      console.error('Get verification history error:', error);
      throw new Error('Failed to fetch verification history');
    }
  }

  // Get verified documents
  async getVerifiedDocuments(verifierWallet) {
    try {
      const documents = await Document.find({
        'verificationHistory.verifiedBy': verifierWallet
      })
      .select('-fileHash')
      .sort({ createdAt: -1 });

      return {
        success: true,
        documents
      };
    } catch (error) {
      console.error('Get verified documents error:', error);
      throw new Error('Failed to fetch verified documents');
    }
  }

  // Get verification statistics
  async getVerifierStats(verifierWallet) {
    try {
      const documents = await Document.find({
        'verificationHistory.verifiedBy': verifierWallet
      });

      let totalVerifications = 0;
      let authenticCount = 0;
      let rejectedCount = 0;

      documents.forEach(doc => {
        doc.verificationHistory.forEach(verification => {
          if (verification.verifiedBy === verifierWallet) {
            totalVerifications++;
            if (verification.result === 'Authentic') {
              authenticCount++;
            } else if (verification.result === 'Invalid') {
              rejectedCount++;
            }
          }
        });
      });

      return {
        success: true,
        stats: {
          totalVerifications,
          authenticCount,
          rejectedCount,
          successRate: totalVerifications > 0 ? (authenticCount / totalVerifications * 100).toFixed(2) : 0
        }
      };
    } catch (error) {
      console.error('Get verifier stats error:', error);
      throw new Error('Failed to fetch verifier statistics');
    }
  }

  // Get pending verifications
  async getPendingVerifications(verifierWallet) {
    try {
      const documents = await Document.find({
        'sharedWith.walletAddress': verifierWallet,
        status: { $in: ['uploaded', 'pending'] }
      })
      .select('-fileHash')
      .sort({ createdAt: -1 });

      return {
        success: true,
        documents
      };
    } catch (error) {
      console.error('Get pending verifications error:', error);
      throw new Error('Failed to fetch pending verifications');
    }
  }
}

module.exports = new VerifierService();
