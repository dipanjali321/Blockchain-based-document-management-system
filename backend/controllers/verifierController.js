const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');
const Verification = require('../models/Verification');
const HashService = require('../utils/hash');
const blockchainService = require('../blockchain/contract');

class VerifierController {
  async getDashboardStats(req, res) {
    try {
      // Get real-time stats from documents collection
      const totalPending = await Document.countDocuments({ status: 'PENDING' });
      const totalVerified = await Document.countDocuments({ status: 'VERIFIED' });
      const totalRejected = await Document.countDocuments({ status: 'REJECTED' });
      
      // Get verifier-specific stats
      const myVerifications = await Document.countDocuments({ 
        verifiedBy: req.walletAddress 
      });
      
      const myVerified = await Document.countDocuments({ 
        verifiedBy: req.walletAddress,
        status: 'VERIFIED'
      });
      
      const myRejected = await Document.countDocuments({ 
        verifiedBy: req.walletAddress,
        status: 'REJECTED'
      });
      
      // Get recent activity
      const recentActivity = await Document.find({
        verifiedBy: req.walletAddress
      })
      .select('title status verifiedAt ownerWallet')
      .sort({ verifiedAt: -1 })
      .limit(5);

      res.json({
        success: true,
        stats: {
          // System stats
          totalPending,
          totalVerified,
          totalRejected,
          
          // Verifier personal stats
          myVerifications,
          myVerified,
          myRejected,
          
          // Recent activity
          recentActivity: recentActivity.map(doc => ({
            documentId: doc._id,
            title: doc.title,
            status: doc.status,
            verifiedAt: doc.verifiedAt,
            owner: doc.ownerWallet
          }))
        }
      });

    } catch (error) {
      console.error('Get dashboard stats error:', error);
      res.status(500).json({ message: 'Failed to get dashboard stats' });
    }
  }

  async verifyDocument(req, res) {
    try {
      const { documentId, decision, notes } = req.body;

      if (!documentId || !decision) {
        return res.status(400).json({ message: 'Document ID and decision required' });
      }

      if (!['VERIFIED', 'REJECTED'].includes(decision)) {
        return res.status(400).json({ message: 'Decision must be VERIFIED or REJECTED' });
      }

      const document = await Document.findById(documentId);
      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }

      if (document.status !== 'PENDING') {
        return res.status(400).json({ message: 'Document already verified' });
      }

      // Update document status with verifier's decision
      document.status = decision;
      document.verifiedBy = req.walletAddress;
      document.verifiedAt = new Date();
      
      // Add to verification history
      document.verificationHistory.push({
        verifiedBy: req.walletAddress,
        verifiedAt: new Date(),
        result: decision,
        notes: notes || '',
        blockchainTx: null
      });
      
      await document.save();

      // Create verification record for analytics
      const verification = new Verification({
        documentId: document._id,
        verifierWallet: req.walletAddress,
        result: decision,
        notes: notes || '',
        timestamp: new Date()
      });
      await verification.save();

      await AuditLog.create({
        user: req.walletAddress,
        action: 'DOCUMENT_VERIFIED',
        resource: 'document',
        details: {
          documentId: document._id,
          result: decision,
          verifiedBy: req.walletAddress,
          notes: notes || ''
        }
      });

      res.json({
        success: true,
        verification: {
          status: decision,
          documentId: document._id,
          title: document.title,
          owner: document.ownerWallet,
          verifiedAt: new Date(),
          notes: notes || ''
        }
      });

    } catch (error) {
      console.error('Verify document error:', error);
      res.status(500).json({ message: 'Verification failed' });
    }
  }

  async bulkVerifyDocuments(req, res) {
    try {
      const { documentIds, decision, notes } = req.body;

      if (!documentIds || !Array.isArray(documentIds) || documentIds.length === 0) {
        return res.status(400).json({ message: 'Document IDs array required' });
      }

      if (!['VERIFIED', 'REJECTED'].includes(decision)) {
        return res.status(400).json({ message: 'Decision must be VERIFIED or REJECTED' });
      }

      const results = [];
      const errors = [];

      for (const documentId of documentIds) {
        try {
          const document = await Document.findById(documentId);
          if (!document) {
            errors.push({ documentId, error: 'Document not found' });
            continue;
          }

          if (document.status !== 'PENDING') {
            errors.push({ documentId, error: 'Document already verified' });
            continue;
          }

          // Update document
          document.status = decision;
          document.verifiedBy = req.walletAddress;
          document.verifiedAt = new Date();
          document.verificationHistory.push({
            verifiedBy: req.walletAddress,
            verifiedAt: new Date(),
            result: decision,
            notes: notes || '',
            blockchainTx: null
          });
          await document.save();

          // Create verification record
          await Verification.create({
            documentId: document._id,
            verifierWallet: req.walletAddress,
            result: decision,
            notes: notes || '',
            timestamp: new Date()
          });

          results.push({
            documentId: document._id,
            title: document.title,
            status: decision
          });

        } catch (error) {
          errors.push({ documentId, error: error.message });
        }
      }

      // Log bulk action
      await AuditLog.create({
        user: req.walletAddress,
        action: 'BULK_VERIFICATION',
        resource: 'document',
        details: {
          decision,
          documentCount: results.length,
          notes: notes || ''
        }
      });

      res.json({
        success: true,
        results,
        errors,
        summary: {
          total: documentIds.length,
          successful: results.length,
          failed: errors.length
        }
      });

    } catch (error) {
      console.error('Bulk verify documents error:', error);
      res.status(500).json({ message: 'Bulk verification failed' });
    }
  }

  async getPendingDocuments(req, res) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      
      // Build query
      const query = { status: 'PENDING' };
      
      // Calculate skip for pagination
      const skip = (page - 1) * limit;
      
      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
      
      // Get pending documents with pagination
      const pendingDocuments = await Document.find(query)
        .select('-fileHash')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));
      
      // Get total count for pagination
      const totalCount = await Document.countDocuments(query);
      
      // Format documents
      const formattedDocuments = pendingDocuments.map(doc => ({
        documentId: doc._id,
        name: doc.fileName,
        title: doc.title,
        description: doc.description,
        owner: doc.ownerWallet,
        uploadedAt: doc.createdAt,
        fileSize: doc.fileSize,
        mimeType: doc.mimeType,
        ipfsCid: doc.ipfsCid
      }));

      res.json({
        success: true,
        documents: formattedDocuments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        }
      });

    } catch (error) {
      console.error('Get pending documents error:', error);
      res.status(500).json({ message: 'Failed to get pending documents' });
    }
  }

  async getVerificationHistory(req, res) {
    try {
      const verifications = await Verification.find({ verifierWallet: req.walletAddress })
        .populate('documentId', 'title fileName ownerWallet createdAt')
        .sort({ timestamp: -1 });

      const history = verifications.map(verification => ({
        documentId: verification.documentId._id,
        title: verification.documentId.title,
        fileName: verification.documentId.fileName,
        owner: verification.documentId.ownerWallet,
        verifiedAt: verification.timestamp,
        result: verification.result,
        notes: verification.notes
      }));

      res.json({
        success: true,
        history
      });

    } catch (error) {
      console.error('Get verification history error:', error);
      res.status(500).json({ message: 'Failed to get verification history' });
    }
  }

  async getVerifiedDocuments(req, res) {
    try {
      const verifications = await Verification.find({ 
        verifierWallet: req.walletAddress,
        result: 'VERIFIED'
      })
      .populate('documentId', '-fileHash')
      .sort({ timestamp: -1 });

      const documents = verifications.map(v => v.documentId);

      res.json({
        success: true,
        documents
      });

    } catch (error) {
      console.error('Get verified documents error:', error);
      res.status(500).json({ message: 'Failed to get verified documents' });
    }
  }

  async updateSettings(req, res) {
    try {
      const { settings } = req.body;
      
      await User.findOneAndUpdate(
        { walletAddress: req.walletAddress },
        { 
          $set: { 
            'settings.notifications': settings.notifications !== undefined ? settings.notifications : true,
            'settings.emailAlerts': settings.emailAlerts !== undefined ? settings.emailAlerts : true
          }
        },
        { new: true }
      );

      await AuditLog.create({
        user: req.walletAddress,
        action: 'SETTINGS_UPDATED',
        resource: 'verifier',
        details: { settings }
      });

      res.json({
        success: true,
        message: 'Settings updated successfully'
      });

    } catch (error) {
      console.error('Update settings error:', error);
      res.status(500).json({ message: 'Failed to update settings' });
    }
  }

  // Get verifier profile
  async getProfile(req, res) {
    try {
      const user = await User.findOne({ walletAddress: req.walletAddress })
        .select('-__v')
        .lean();
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Verifier profile not found'
        });
      }

      // Get verification statistics
      const stats = await Verification.aggregate([
        { $match: { verifierWallet: req.walletAddress } },
        {
          $group: {
            _id: '$result',
            count: { $sum: 1 }
          }
        }
      ]);

      const verificationStats = {
        totalVerified: stats.find(s => s._id === 'VERIFIED')?.count || 0,
        totalRejected: stats.find(s => s._id === 'REJECTED')?.count || 0,
        totalProcessed: stats.reduce((acc, s) => acc + s.count, 0)
      };

      res.json({
        success: true,
        profile: {
          walletAddress: user.walletAddress,
          role: user.role,
          status: user.status,
          isApproved: user.isApproved,
          profile: user.profile,
          settings: user.settings,
          createdAt: user.createdAt,
          verificationStats
        }
      });
    } catch (error) {
      console.error('Get verifier profile error:', error);
      res.status(500).json({ message: 'Failed to fetch verifier profile' });
    }
  }

  // Update verifier profile
  async updateProfile(req, res) {
    try {
      const { profile } = req.body;
      
      if (!profile) {
        return res.status(400).json({
          success: false,
          message: 'Profile data required'
        });
      }

      const updatedUser = await User.findOneAndUpdate(
        { walletAddress: req.walletAddress },
        { 
          $set: { 
            'profile.name': profile.name,
            'profile.email': profile.email,
            'profile.avatar': profile.avatar
          }
        },
        { new: true, runValidators: true }
      ).select('-__v');

      await AuditLog.create({
        user: req.walletAddress,
        action: 'PROFILE_UPDATED',
        resource: 'verifier',
        details: {
          updatedFields: Object.keys(profile),
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        profile: updatedUser.profile
      });
    } catch (error) {
      console.error('Update verifier profile error:', error);
      res.status(500).json({ message: 'Failed to update profile' });
    }
  }

  // Get verification analytics
  async getAnalytics(req, res) {
    try {
      const { period = '30d' } = req.query;
      
      // Calculate date range
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Get verification trends
      const dailyStats = await Verification.aggregate([
        {
          $match: {
            verifierWallet: req.walletAddress,
            timestamp: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
            },
            verified: {
              $sum: { $cond: [{ $eq: ['$result', 'VERIFIED'] }, 1, 0] }
            },
            rejected: {
              $sum: { $cond: [{ $eq: ['$result', 'REJECTED'] }, 1, 0] }
            },
            total: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      // Get document type statistics
      const typeStats = await Verification.aggregate([
        {
          $match: {
            verifierWallet: req.walletAddress,
            timestamp: { $gte: startDate }
          }
        },
        {
          $lookup: {
            from: 'documents',
            localField: 'documentId',
            foreignField: '_id',
            as: 'document'
          }
        },
        { $unwind: '$document' },
        {
          $group: {
            _id: '$document.mimeType',
            count: { $sum: 1 },
            verified: {
              $sum: { $cond: [{ $eq: ['$result', 'VERIFIED'] }, 1, 0] }
            }
          }
        }
      ]);

      // Get performance metrics
      const totalVerifications = await Verification.countDocuments({
        verifierWallet: req.walletAddress,
        timestamp: { $gte: startDate }
      });

      const avgVerificationsPerDay = totalVerifications / days;

      res.json({
        success: true,
        analytics: {
          period,
          dailyStats,
          typeStats,
          summary: {
            totalVerifications,
            avgVerificationsPerDay: Math.round(avgVerificationsPerDay * 10) / 10,
            days
          }
        }
      });
    } catch (error) {
      console.error('Get analytics error:', error);
      res.status(500).json({ message: 'Failed to get analytics' });
    }
  }

  // Get document details for verification
  async getDocumentDetails(req, res) {
    try {
      const { documentId } = req.params;
      
      const document = await Document.findById(documentId)
        .select('-fileHash')
        .populate('ownerWallet', 'walletAddress profile.name profile.email')
        .lean();

      if (!document) {
        return res.status(404).json({
          success: false,
          message: 'Document not found'
        });
      }

      if (document.status !== 'PENDING') {
        return res.status(400).json({
          success: false,
          message: 'Document is not pending verification'
        });
      }

      // Get previous verifications for this document
      const previousVerifications = await Verification.find({
        documentId: document._id
      })
      .populate('verifierWallet', 'walletAddress profile.name')
      .sort({ timestamp: -1 })
      .lean();

      res.json({
        success: true,
        document: {
          ...document,
          owner: document.ownerWallet,
          previousVerifications
        }
      });
    } catch (error) {
      console.error('Get document details error:', error);
      res.status(500).json({ message: 'Failed to get document details' });
    }
  }

  // Search documents
  async searchDocuments(req, res) {
    try {
      const { 
        query, 
        status = 'PENDING', 
        page = 1, 
        limit = 10,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;
      
      const skip = (page - 1) * limit;
      
      // Build search query
      let searchQuery = { status };
      
      if (query) {
        searchQuery.$or = [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { fileName: { $regex: query, $options: 'i' } },
          { ownerWallet: { $regex: query, $options: 'i' } }
        ];
      }
      
      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
      
      const documents = await Document.find(searchQuery)
        .select('-fileHash')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));
      
      const totalCount = await Document.countDocuments(searchQuery);
      
      const formattedDocuments = documents.map(doc => ({
        documentId: doc._id,
        name: doc.fileName,
        title: doc.title,
        description: doc.description,
        owner: doc.ownerWallet,
        uploadedAt: doc.createdAt,
        fileSize: doc.fileSize,
        mimeType: doc.mimeType,
        ipfsCid: doc.ipfsCid,
        status: doc.status
      }));

      res.json({
        success: true,
        documents: formattedDocuments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        },
        searchQuery: { query, status }
      });
    } catch (error) {
      console.error('Search documents error:', error);
      res.status(500).json({ message: 'Failed to search documents' });
    }
  }

  // Get verification queue statistics
  async getQueueStats(req, res) {
    try {
      const queueStats = await Document.aggregate([
        { $match: { status: 'PENDING' } },
        {
          $group: {
            _id: null,
            totalPending: { $sum: 1 },
            avgFileSize: { $avg: '$fileSize' },
            oldestDocument: { $min: '$createdAt' },
            newestDocument: { $max: '$createdAt' }
          }
        }
      ]);

      const stats = queueStats[0] || {
        totalPending: 0,
        avgFileSize: 0,
        oldestDocument: null,
        newestDocument: null
      };

      // Get my position in queue
      const myPendingCount = await Document.countDocuments({
        status: 'PENDING',
        assignedTo: req.walletAddress
      });

      res.json({
        success: true,
        queueStats: {
          ...stats,
          myAssignedCount: myPendingCount,
          unassignedCount: Math.max(0, stats.totalPending - myPendingCount)
        }
      });
    } catch (error) {
      console.error('Get queue stats error:', error);
      res.status(500).json({ message: 'Failed to get queue statistics' });
    }
  }

  // Assign document to verifier
  async assignDocument(req, res) {
    try {
      const { documentId } = req.body;
      
      if (!documentId) {
        return res.status(400).json({
          success: false,
          message: 'Document ID required'
        });
      }

      const document = await Document.findByIdAndUpdate(
        documentId,
        { 
          assignedTo: req.walletAddress,
          assignedAt: new Date()
        },
        { new: true }
      );

      if (!document) {
        return res.status(404).json({
          success: false,
          message: 'Document not found'
        });
      }

      await AuditLog.create({
        user: req.walletAddress,
        action: 'DOCUMENT_ASSIGNED',
        resource: 'document',
        details: {
          documentId: documentId,
          assignedTo: req.walletAddress,
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Document assigned successfully',
        document: {
          id: document._id,
          title: document.title,
          assignedTo: document.assignedTo,
          assignedAt: document.assignedAt
        }
      });
    } catch (error) {
      console.error('Assign document error:', error);
      res.status(500).json({ message: 'Failed to assign document' });
    }
  }
}

module.exports = new VerifierController();
