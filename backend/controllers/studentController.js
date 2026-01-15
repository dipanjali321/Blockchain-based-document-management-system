const documentService = require('../services/documentService');
const Document = require('../models/Document');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Verification = require('../models/Verification');

class StudentController {
  // Get student statistics
  async getStudentStats(req, res) {
    try {
      const stats = await documentService.getStudentStats(req.user._id);
      res.json({
        success: true,
        stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch student statistics'
      });
    }
  }

  // Get student documents
  async getStudentDocuments(req, res) {
    try {
      const documents = await documentService.getUserDocuments(req.user._id);
      res.json({
        success: true,
        documents
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch student documents'
      });
    }
  }

  // Upload document
  async uploadDocument(req, res) {
    try {
      const documentData = {
        ...req.body,
        owner: req.user._id
      };
      
      const document = await documentService.uploadDocument(documentData);
      res.json({
        success: true,
        document
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to upload document'
      });
    }
  }

  // Share document
  async shareDocument(req, res) {
    try {
      const { documentId, verifierWallet } = req.body;
      
      const result = await documentService.shareDocument(
        documentId, 
        verifierWallet, 
        req.user._id
      );
      
      res.json({
        success: true,
        result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to share document'
      });
    }
  }

  // Get shared documents
  async getSharedDocuments(req, res) {
    try {
      const documents = await documentService.getSharedDocuments(req.user._id);
      res.json({
        success: true,
        documents
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch shared documents'
      });
    }
  }

  // Get student profile
  async getProfile(req, res) {
    try {
      const user = await User.findOne({ walletAddress: req.walletAddress })
        .select('-__v')
        .lean();
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      res.json({
        success: true,
        profile: {
          walletAddress: user.walletAddress,
          role: user.role,
          status: user.status,
          profile: user.profile,
          settings: user.settings,
          createdAt: user.createdAt
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch student profile'
      });
    }
  }

  // Update student profile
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
        resource: 'student',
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
      res.status(500).json({
        success: false,
        message: 'Failed to update profile'
      });
    }
  }

  // Get document verification status
  async getDocumentStatus(req, res) {
    try {
      const { documentId } = req.params;
      
      const document = await Document.findById(documentId)
        .select('title status verificationHistory createdAt updatedAt')
        .populate('verificationHistory.verifiedBy', 'walletAddress profile.name')
        .lean();

      if (!document) {
        return res.status(404).json({
          success: false,
          message: 'Document not found'
        });
      }

      // Check if user owns this document
      if (document.ownerWallet !== req.walletAddress) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      res.json({
        success: true,
        document: {
          id: document._id,
          title: document.title,
          status: document.status,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
          verificationHistory: document.verificationHistory
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to get document status'
      });
    }
  }

  // Get student verification history
  async getVerificationHistory(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const skip = (page - 1) * limit;

      let query = { ownerWallet: req.walletAddress };
      if (status && ['PENDING', 'VERIFIED', 'REJECTED'].includes(status)) {
        query.status = status;
      }

      const documents = await Document.find(query)
        .select('title status createdAt updatedAt verifiedBy verifiedAt verificationHistory')
        .populate('verifiedBy', 'walletAddress profile.name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const totalCount = await Document.countDocuments(query);

      const history = documents.map(doc => ({
        documentId: doc._id,
        title: doc.title,
        status: doc.status,
        uploadedAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        verifiedAt: doc.verifiedAt,
        verifiedBy: doc.verifiedBy ? {
          walletAddress: doc.verifiedBy.walletAddress,
          name: doc.verifiedBy.profile?.name || 'Unknown'
        } : null,
        verificationHistory: doc.verificationHistory
      }));

      res.json({
        success: true,
        history,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to get verification history'
      });
    }
  }

  // Update student settings
  async updateSettings(req, res) {
    try {
      const { settings } = req.body;
      
      if (!settings) {
        return res.status(400).json({
          success: false,
          message: 'Settings data required'
        });
      }

      const updatedUser = await User.findOneAndUpdate(
        { walletAddress: req.walletAddress },
        { 
          $set: { 
            'settings.notifications': settings.notifications !== undefined ? settings.notifications : true,
            'settings.emailAlerts': settings.emailAlerts !== undefined ? settings.emailAlerts : true
          }
        },
        { new: true, runValidators: true }
      ).select('settings');

      await AuditLog.create({
        user: req.walletAddress,
        action: 'SETTINGS_UPDATED',
        resource: 'student',
        details: {
          updatedSettings: Object.keys(settings),
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Settings updated successfully',
        settings: updatedUser.settings
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update settings'
      });
    }
  }

  // Delete document
  async deleteDocument(req, res) {
    try {
      const { documentId } = req.params;
      
      const document = await Document.findById(documentId);
      if (!document) {
        return res.status(404).json({
          success: false,
          message: 'Document not found'
        });
      }

      // Check if user owns this document
      if (document.ownerWallet !== req.walletAddress) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Only allow deletion of documents that are not being verified
      if (document.status === 'PENDING') {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete document currently under verification'
        });
      }

      await Document.findByIdAndDelete(documentId);

      await AuditLog.create({
        user: req.walletAddress,
        action: 'DOCUMENT_DELETED',
        resource: 'document',
        details: {
          documentId: documentId,
          documentTitle: document.title,
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Document deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete document'
      });
    }
  }

  // Get available verifiers
  async getAvailableVerifiers(req, res) {
    try {
      const verifiers = await User.find({
        role: 'verifier',
        status: 'ACTIVE',
        isApproved: true
      })
      .select('walletAddress profile.name profile.email')
      .sort({ 'profile.name': 1 })
      .lean();

      res.json({
        success: true,
        verifiers: verifiers.map(v => ({
          walletAddress: v.walletAddress,
          name: v.profile?.name || 'Unknown Verifier',
          email: v.profile?.email
        }))
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to get available verifiers'
      });
    }
  }
}

module.exports = new StudentController();
