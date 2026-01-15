const Document = require('../models/Document');
const ipfsService = require('../utils/ipfs');
const hashService = require('../utils/hash');
const blockchainService = require('../blockchain/contract');
const AuditLog = require('../models/AuditLog');

class DocumentService {
  // Upload document to IPFS and blockchain
  async uploadDocument(documentData) {
    try {
      // Generate file hash
      const fileBuffer = Buffer.from(documentData.fileBuffer, 'base64');
      const fileHash = hashService.generateSHA256(fileBuffer);

      // Upload to IPFS
      const ipfsResult = await ipfsService.uploadFile(fileBuffer, documentData.fileName);

      // Store hash on blockchain
      let blockchainTx = null;
      try {
        const blockchainResult = await blockchainService.storeDocumentHash(
          fileHash,
          documentData.owner
        );
        blockchainTx = blockchainResult.transactionHash;
      } catch (error) {
        console.error('Blockchain storage failed:', error);
      }

      // Create document record
      const document = new Document({
        title: documentData.title,
        description: documentData.description,
        fileHash,
        ipfsCid: ipfsResult.cid,
        owner: documentData.owner,
        fileName: documentData.fileName,
        fileSize: fileBuffer.length,
        mimeType: documentData.mimeType,
        blockchainTx,
        status: 'uploaded'
      });

      await document.save();

      // Log upload event
      await AuditLog.create({
        user: documentData.owner,
        action: 'DOCUMENT_UPLOADED',
        resource: 'document',
        details: {
          documentId: document._id,
          fileHash,
          ipfsCid: ipfsResult.cid,
          blockchainTx
        }
      });

      return {
        success: true,
        document: {
          id: document._id,
          title: document.title,
          fileHash,
          ipfsCid: ipfsResult.cid,
          status: document.status,
          blockchainTx
        }
      };
    } catch (error) {
      console.error('Document upload error:', error);
      throw new Error('Failed to upload document');
    }
  }

  // Get user documents
  async getUserDocuments(userId) {
    try {
      const documents = await Document.find({ owner: userId })
        .select('-fileHash')
        .sort({ createdAt: -1 });
      
      return {
        success: true,
        documents
      };
    } catch (error) {
      console.error('Get user documents error:', error);
      throw new Error('Failed to fetch user documents');
    }
  }

  // Get shared documents
  async getSharedDocuments(userId) {
    try {
      const documents = await Document.find({
        'sharedWith.walletAddress': userId
      })
        .select('-fileHash')
        .sort({ createdAt: -1 });
      
      return {
        success: true,
        documents
      };
    } catch (error) {
      console.error('Get shared documents error:', error);
      throw new Error('Failed to fetch shared documents');
    }
  }

  // Share document with verifier
  async shareDocument(documentId, verifierWallet, ownerWallet) {
    try {
      const document = await Document.findOne({
        _id: documentId,
        owner: ownerWallet
      });

      if (!document) {
        throw new Error('Document not found or access denied');
      }

      // Check if already shared
      const alreadyShared = document.sharedWith.some(
        share => share.walletAddress === verifierWallet.toLowerCase()
      );

      if (alreadyShared) {
        throw new Error('Document already shared with this verifier');
      }

      // Add to shared list
      document.sharedWith.push({
        walletAddress: verifierWallet.toLowerCase(),
        sharedAt: new Date()
      });

      await document.save();

      // Log sharing event
      await AuditLog.create({
        user: ownerWallet,
        action: 'DOCUMENT_SHARED',
        resource: 'document',
        details: {
          documentId,
          sharedWith: verifierWallet
        }
      });

      return {
        success: true,
        message: 'Document shared successfully'
      };
    } catch (error) {
      console.error('Share document error:', error);
      throw error;
    }
  }

  // Get student statistics
  async getStudentStats(userId) {
    try {
      const stats = await Document.aggregate([
        { $match: { owner: userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const result = {
        total: 0,
        uploaded: 0,
        verified: 0,
        pending: 0,
        rejected: 0
      };

      stats.forEach(stat => {
        result.total += stat.count;
        result[stat._id] = stat.count;
      });

      return {
        success: true,
        stats: result
      };
    } catch (error) {
      console.error('Get student stats error:', error);
      throw new Error('Failed to fetch student statistics');
    }
  }

  // Get document details
  async getDocumentDetails(documentId) {
    try {
      const document = await Document.findById(documentId);
      
      if (!document) {
        throw new Error('Document not found');
      }

      return {
        success: true,
        document
      };
    } catch (error) {
      console.error('Get document details error:', error);
      throw new Error('Failed to fetch document details');
    }
  }

  // Delete document
  async deleteDocument(documentId, ownerWallet) {
    try {
      const document = await Document.findOne({
        _id: documentId,
        owner: ownerWallet
      });

      if (!document) {
        throw new Error('Document not found or access denied');
      }

      await Document.findByIdAndDelete(documentId);

      // Log deletion event
      await AuditLog.create({
        user: ownerWallet,
        action: 'DOCUMENT_DELETED',
        resource: 'document',
        details: {
          documentId,
          title: document.title
        }
      });

      return {
        success: true,
        message: 'Document deleted successfully'
      };
    } catch (error) {
      console.error('Delete document error:', error);
      throw new Error('Failed to delete document');
    }
  }
}

module.exports = new DocumentService();
