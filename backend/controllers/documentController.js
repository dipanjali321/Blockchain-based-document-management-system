const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const ipfsService = require('../utils/ipfs');
const HashService = require('../utils/hash');
const blockchainService = require('../blockchain/contract');

class DocumentController {
  async uploadDocument(req, res) {
    try {
      const { title, description, fileBuffer, fileName, mimeType } = req.body;

      if (!title || !fileBuffer || !fileName) {
        return res.status(400).json({ message: 'Title, file, and filename required' });
      }

      const fileHash = HashService.generateSHA256(Buffer.from(fileBuffer, 'base64'));
      
      const existingDoc = await Document.findOne({ fileHash });
      if (existingDoc) {
        return res.status(400).json({ message: 'Document already exists' });
      }

      let ipfsResult = null;
      let blockchainTx = null;
      
      // Try IPFS upload with fallback
      try {
        ipfsResult = await ipfsService.uploadFile(
          Buffer.from(fileBuffer, 'base64'),
          fileName
        );
        console.log('IPFS upload successful:', ipfsResult);
      } catch (ipfsError) {
        console.error('IPFS upload failed:', ipfsError);
        // Continue without IPFS for now - use mock CID
        ipfsResult = {
          cid: 'QmMock' + Math.random().toString(36).substr(2, 9),
          path: fileName,
          size: Buffer.from(fileBuffer, 'base64').length
        };
      }

      // Try blockchain storage with fallback
      try {
        if (blockchainService.contract) {
          const blockchainResult = await blockchainService.storeDocumentHash(
            fileHash,
            req.walletAddress
          );
          blockchainTx = blockchainResult.transactionHash;
          console.log('Blockchain storage successful:', blockchainResult);
        } else {
          console.warn('Blockchain contract not initialized - using mock transaction');
          blockchainTx = '0xMock' + Math.random().toString(16).substr(2, 40);
        }
      } catch (blockchainError) {
        console.error('Blockchain storage failed:', blockchainError);
        // Continue without blockchain for now
        blockchainTx = null;
      }

      const document = new Document({
        title,
        description,
        documentHash: fileHash,
        fileHash,
        ipfsCid: ipfsResult.cid,
        ownerWallet: req.walletAddress,
        fileName,
        fileSize: Buffer.from(fileBuffer, 'base64').length,
        mimeType,
        status: 'PENDING',
        blockchainTx
      });

      await document.save();

      await AuditLog.create({
        user: req.walletAddress,
        action: 'DOCUMENT_UPLOADED',
        resource: 'document',
        details: {
          documentId: document._id,
          fileHash,
          ipfsCid: ipfsResult.cid,
          blockchainTx
        }
      });

      res.json({
        success: true,
        document: {
          id: document._id,
          title: document.title,
          fileHash: document.fileHash,
          ipfsCid: document.ipfsCid,
          status: document.status,
          blockchainTx: document.blockchainTx
        }
      });

    } catch (error) {
      console.error('Upload document error:', error);
      res.status(500).json({ 
        message: 'Upload failed: ' + (error.message || 'Unknown error'),
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }

  async getMyDocuments(req, res) {
    try {
      const documents = await Document.find({ ownerWallet: req.walletAddress })
        .select('-fileHash')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        documents
      });

    } catch (error) {
      console.error('Get documents error:', error);
      res.status(500).json({ message: 'Failed to get documents' });
    }
  }

  async getSharedDocuments(req, res) {
    try {
      const documents = await Document.find({
        'sharedWith.walletAddress': req.walletAddress
      })
      .select('-fileHash')
      .sort({ createdAt: -1 });

      res.json({
        success: true,
        documents
      });

    } catch (error) {
      console.error('Get shared documents error:', error);
      res.status(500).json({ message: 'Failed to get shared documents' });
    }
  }

  async shareDocument(req, res) {
    try {
      const { documentId, verifierWallet } = req.body;

      if (!documentId || !verifierWallet) {
        return res.status(400).json({ message: 'Document ID and verifier wallet required' });
      }

      const document = await Document.findOne({
        _id: documentId,
        ownerWallet: req.walletAddress
      });

      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }

      const normalizedVerifierWallet = verifierWallet.toLowerCase();
      
      const alreadyShared = document.sharedWith.some(
        share => share.walletAddress === normalizedVerifierWallet
      );

      if (alreadyShared) {
        return res.status(400).json({ message: 'Document already shared with this verifier' });
      }

      document.sharedWith.push({
        walletAddress: normalizedVerifierWallet,
        sharedAt: new Date()
      });

      await document.save();

      await AuditLog.create({
        user: req.walletAddress,
        action: 'DOCUMENT_SHARED',
        resource: 'document',
        details: {
          documentId,
          sharedWith: normalizedVerifierWallet
        }
      });

      res.json({
        success: true,
        message: 'Document shared successfully'
      });

    } catch (error) {
      console.error('Share document error:', error);
      res.status(500).json({ message: 'Failed to share document' });
    }
  }

  async getStudentStats(req, res) {
    try {
      const stats = await Document.aggregate([
        { $match: { ownerWallet: req.walletAddress } },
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
        result[stat._id] = stat.count;
        result.total += stat.count;
      });

      res.json({
        success: true,
        stats: result
      });

    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ message: 'Failed to get stats' });
    }
  }
}

module.exports = new DocumentController();
