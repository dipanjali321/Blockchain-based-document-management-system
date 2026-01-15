const User = require('../models/User');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const blockchainService = require('../blockchain/contract');

class AdminService {
  // User management
  async getAllUsers() {
    try {
      const users = await User.find({})
        .select('-__v')
        .sort({ createdAt: -1 });

      return {
        success: true,
        users
      };
    } catch (error) {
      console.error('Get all users error:', error);
      throw new Error('Failed to fetch users');
    }
  }

  async updateUserRole(userData) {
    try {
      const { walletAddress, role, isActive } = userData;
      
      const updateData = {};
      if (role !== undefined) updateData.role = role;
      if (isActive !== undefined) updateData.isActive = isActive;

      const user = await User.findOneAndUpdate(
        { walletAddress: walletAddress.toLowerCase() },
        updateData,
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      // Log role change
      await AuditLog.create({
        user: userData.updatedBy || walletAddress,
        action: 'USER_ROLE_UPDATED',
        resource: 'user',
        details: {
          targetUser: walletAddress,
          updateData,
          updatedBy: userData.updatedBy
        }
      });

      // Update role on blockchain if needed
      if (role && role !== user.role) {
        try {
          await blockchainService.updateUserRole(walletAddress, role);
        } catch (error) {
          console.error('Blockchain role update failed:', error);
        }
      }

      return {
        success: true,
        user
      };
    } catch (error) {
      console.error('Update user role error:', error);
      throw new Error('Failed to update user role');
    }
  }

  async getUserDetails(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        user
      };
    } catch (error) {
      console.error('Get user details error:', error);
      throw new Error('Failed to fetch user details');
    }
  }

  // Verifier management
  async getVerifierRequests() {
    try {
      const verifiers = await User.find({ role: 'verifier' })
        .select('-__v')
        .sort({ createdAt: -1 });

      return {
        success: true,
        verifiers
      };
    } catch (error) {
      console.error('Get verifier requests error:', error);
      throw new Error('Failed to fetch verifier requests');
    }
  }

  async approveVerifier(walletAddress) {
    try {
      const user = await User.findOneAndUpdate(
        { walletAddress: walletAddress.toLowerCase() },
        { isActive: true },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      // Log approval
      await AuditLog.create({
        user: walletAddress,
        action: 'VERIFIER_APPROVED',
        resource: 'user',
        details: {
          approvedVerifier: walletAddress
        }
      });

      return {
        success: true,
        message: 'Verifier approved successfully'
      };
    } catch (error) {
      console.error('Approve verifier error:', error);
      throw new Error('Failed to approve verifier');
    }
  }

  async rejectVerifier(walletAddress, reason) {
    try {
      const user = await User.findOneAndUpdate(
        { walletAddress: walletAddress.toLowerCase() },
        { role: null, isActive: false },
        { new: true }
      );

      if (!user) {
        throw new Error('User not found');
      }

      // Log rejection
      await AuditLog.create({
        user: walletAddress,
        action: 'VERIFIER_REJECTED',
        resource: 'user',
        details: {
          rejectedVerifier: walletAddress,
          reason
        }
      });

      return {
        success: true,
        message: 'Verifier rejected successfully'
      };
    } catch (error) {
      console.error('Reject verifier error:', error);
      throw new Error('Failed to reject verifier');
    }
  }

  // Document management
  async getAllDocuments() {
    try {
      const documents = await Document.find({})
        .select('-fileHash')
        .populate('owner', 'walletAddress role')
        .sort({ createdAt: -1 });

      return {
        success: true,
        documents
      };
    } catch (error) {
      console.error('Get all documents error:', error);
      throw new Error('Failed to fetch documents');
    }
  }

  async deleteDocument(documentId) {
    try {
      const document = await Document.findByIdAndDelete(documentId);
      
      if (!document) {
        throw new Error('Document not found');
      }

      // Log deletion
      await AuditLog.create({
        user: 'admin',
        action: 'DOCUMENT_DELETED',
        resource: 'document',
        details: {
          documentId,
          title: document.title,
          owner: document.owner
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

  async updateDocumentStatus(documentId, status) {
    try {
      const document = await Document.findByIdAndUpdate(
        documentId,
        { status },
        { new: true }
      );

      if (!document) {
        throw new Error('Document not found');
      }

      // Log status update
      await AuditLog.create({
        user: 'admin',
        action: 'DOCUMENT_STATUS_UPDATED',
        resource: 'document',
        details: {
          documentId,
          newStatus: status,
          oldStatus: document.status
        }
      });

      return {
        success: true,
        message: 'Document status updated successfully'
      };
    } catch (error) {
      console.error('Update document status error:', error);
      throw new Error('Failed to update document status');
    }
  }

  // Audit logs
  async getAuditLogs(params = {}) {
    try {
      const { page = 1, limit = 50, action, user } = params;
      const filter = {};
      
      if (action) filter.action = action;
      if (user) filter.user = user;

      const logs = await AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await AuditLog.countDocuments(filter);

      return {
        success: true,
        logs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Get audit logs error:', error);
      throw new Error('Failed to fetch audit logs');
    }
  }

  async getAuditLogDetails(logId) {
    try {
      const log = await AuditLog.findById(logId);
      
      if (!log) {
        throw new Error('Audit log not found');
      }

      return {
        success: true,
        log
      };
    } catch (error) {
      console.error('Get audit log details error:', error);
      throw new Error('Failed to fetch audit log details');
    }
  }

  // System statistics
  async getSystemStats() {
    try {
      const userStats = await User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]);

      const documentStats = await Document.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const totalUsers = await User.countDocuments();
      const totalDocuments = await Document.countDocuments();
      const totalVerifications = await AuditLog.countDocuments({ action: 'DOCUMENT_VERIFIED' });

      return {
        success: true,
        stats: {
          users: {
            total: totalUsers,
            byRole: userStats.reduce((acc, stat) => {
              acc[stat._id || 'unassigned'] = stat.count;
              return acc;
            }, {})
          },
          documents: {
            total: totalDocuments,
            byStatus: documentStats.reduce((acc, stat) => {
              acc[stat._id] = stat.count;
              return acc;
            }, {})
          },
          verifications: totalVerifications
        }
      };
    } catch (error) {
      console.error('Get system stats error:', error);
      throw new Error('Failed to fetch system statistics');
    }
  }

  // Export functionality
  async exportUsers() {
    try {
      const users = await User.find({})
        .select('-__v')
        .sort({ createdAt: -1 });

      return {
        success: true,
        data: users,
        filename: `users_export_${new Date().toISOString().split('T')[0]}.json`
      };
    } catch (error) {
      console.error('Export users error:', error);
      throw new Error('Failed to export users');
    }
  }

  async exportDocuments() {
    try {
      const documents = await Document.find({})
        .select('-fileHash')
        .populate('owner', 'walletAddress role')
        .sort({ createdAt: -1 });

      return {
        success: true,
        data: documents,
        filename: `documents_export_${new Date().toISOString().split('T')[0]}.json`
      };
    } catch (error) {
      console.error('Export documents error:', error);
      throw new Error('Failed to export documents');
    }
  }

  async exportAuditLogs(params = {}) {
    try {
      const logs = await this.getAuditLogs(params);
      
      return {
        success: true,
        data: logs.logs,
        filename: `audit_logs_export_${new Date().toISOString().split('T')[0]}.json`
      };
    } catch (error) {
      console.error('Export audit logs error:', error);
      throw new Error('Failed to export audit logs');
    }
  }
}

module.exports = new AdminService();
