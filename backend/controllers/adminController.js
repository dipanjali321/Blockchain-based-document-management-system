const User = require('../models/User');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');

class AdminController {
  // 1️⃣ ADMIN DASHBOARD STATS
  async getSystemStats(req, res) {
    try {
      const totalUsers = await User.countDocuments({ status: { $ne: 'REMOVED' } });
      const students = await User.countDocuments({ role: 'student', status: { $ne: 'REMOVED' } });
      const verifiers = await User.countDocuments({ role: 'verifier', status: { $ne: 'REMOVED' } });
      const pendingVerifiers = await User.countDocuments({ role: 'verifier', status: 'PENDING' });
      const approvedVerifiers = await User.countDocuments({ role: 'verifier', isApproved: true, status: 'ACTIVE' });
      const documents = await Document.countDocuments();
      const recentVerifications = await AuditLog.countDocuments({ 
        action: 'DOCUMENT_VERIFIED',
        timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });

      res.json({
        success: true,
        stats: {
          totalUsers,
          students,
          verifiers,
          pendingVerifiers,
          approvedVerifiers,
          documents,
          recentVerifications
        }
      });

    } catch (error) {
      console.error('Get system stats error:', error);
      res.status(500).json({ message: 'Failed to get system stats' });
    }
  }

  // 2️⃣ GET PENDING VERIFIERS
  async getVerifierRequests(req, res) {
    try {
      const pendingVerifiers = await User.find({ 
        role: 'verifier', 
        status: 'PENDING' 
      })
      .select('walletAddress profile createdAt')
      .sort({ createdAt: -1 });

      res.json({
        success: true,
        verifiers: pendingVerifiers,
        count: pendingVerifiers.length
      });

    } catch (error) {
      console.error('Get verifier requests error:', error);
      res.status(500).json({ message: 'Failed to get verifier requests' });
    }
  }

  // 3️⃣ APPROVE VERIFIER
  async approveVerifier(req, res) {
    try {
      const { wallet } = req.body;

      if (!wallet) {
        return res.status(400).json({ message: 'Wallet address required' });
      }

      const verifier = await User.findOneAndUpdate(
        { walletAddress: wallet.toLowerCase(), role: 'verifier', status: 'PENDING' },
        { status: 'ACTIVE', isApproved: true },
        { new: true }
      );

      if (!verifier) {
        return res.status(404).json({ message: 'Pending verifier not found' });
      }

      // Log approval
      await AuditLog.create({
        user: req.walletAddress,
        action: 'VERIFIER_APPROVED',
        resource: 'admin',
        details: {
          approvedVerifier: wallet,
          performedBy: req.walletAddress,
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Verifier approved successfully',
        verifier: {
          walletAddress: verifier.walletAddress,
          status: 'ACTIVE',
          isApproved: true
        }
      });

    } catch (error) {
      console.error('Approve verifier error:', error);
      res.status(500).json({ message: 'Failed to approve verifier' });
    }
  }

  // 4️⃣ GET STUDENTS
  async getStudents(req, res) {
    try {
      const students = await User.find({ 
        role: 'student', 
        status: { $ne: 'REMOVED' } 
      })
      .select('walletAddress profile status createdAt')
      .sort({ createdAt: -1 });

      res.json({
        success: true,
        students
      });

    } catch (error) {
      console.error('Get students error:', error);
      res.status(500).json({ message: 'Failed to get students' });
    }
  }

  // 5️⃣ GET VERIFIERS
  async getVerifiers(req, res) {
    try {
      const verifiers = await User.find({ 
        role: 'verifier', 
        status: { $ne: 'REMOVED' } 
      })
      .select('walletAddress profile status isApproved createdAt')
      .sort({ createdAt: -1 });

      res.json({
        success: true,
        verifiers
      });

    } catch (error) {
      console.error('Get verifiers error:', error);
      res.status(500).json({ message: 'Failed to get verifiers' });
    }
  }

  // 6️⃣ REMOVE STUDENT
  async removeStudent(req, res) {
    try {
      const { wallet } = req.params;

      const student = await User.findOneAndUpdate(
        { walletAddress: wallet.toLowerCase(), role: 'student' },
        { status: 'REMOVED' },
        { new: true }
      );

      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      // Log the removal
      await AuditLog.create({
        user: req.walletAddress,
        action: 'STUDENT_REMOVED',
        resource: 'admin',
        details: {
          removedStudent: wallet,
          performedBy: req.walletAddress
        }
      });

      res.json({
        success: true,
        message: 'Student removed successfully'
      });

    } catch (error) {
      console.error('Remove student error:', error);
      res.status(500).json({ message: 'Failed to remove student' });
    }
  }

  // 7️⃣ REMOVE/DISABLE VERIFIER
  async removeVerifier(req, res) {
    try {
      const { wallet } = req.params;

      const verifier = await User.findOneAndUpdate(
        { walletAddress: wallet.toLowerCase(), role: 'verifier' },
        { status: 'DISABLED' },
        { new: true }
      );

      if (!verifier) {
        return res.status(404).json({ message: 'Verifier not found' });
      }

      // Log the removal
      await AuditLog.create({
        user: req.walletAddress,
        action: 'VERIFIER_DISABLED',
        resource: 'admin',
        details: {
          disabledVerifier: wallet,
          performedBy: req.walletAddress
        }
      });

      res.json({
        success: true,
        message: 'Verifier disabled successfully'
      });

    } catch (error) {
      console.error('Remove verifier error:', error);
      res.status(500).json({ message: 'Failed to disable verifier' });
    }
  }

  // 8️⃣ AUDIT LOGS
  async getAuditLogs(req, res) {
    try {
      const { page = 1, limit = 50, action } = req.query;
      const skip = (page - 1) * limit;

      let query = {};
      if (action) {
        query.action = action;
      }

      const logs = await AuditLog.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .select('user action resource details timestamp');

      const total = await AuditLog.countDocuments(query);

      res.json({
        success: true,
        logs,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalCount: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      });

    } catch (error) {
      console.error('Get audit logs error:', error);
      res.status(500).json({ message: 'Failed to get audit logs' });
    }
  }

  // Legacy methods for backward compatibility
  async getAllUsers(req, res) {
    try {
      const users = await User.find({ status: { $ne: 'REMOVED' } })
        .select('walletAddress role status profile createdAt')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        users
      });

    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ message: 'Failed to get users' });
    }
  }

  async updateUserRole(req, res) {
    try {
      const { walletAddress, role, status } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ message: 'Wallet address required' });
      }

      const updateData = {};
      if (role !== undefined) {
        if (!['student', 'verifier', 'admin', null].includes(role)) {
          return res.status(400).json({ message: 'Invalid role' });
        }
        updateData.role = role;
      }

      if (status !== undefined) {
        if (!['ACTIVE', 'PENDING', 'DISABLED', 'REMOVED'].includes(status)) {
          return res.status(400).json({ message: 'Invalid status' });
        }
        updateData.status = status;
      }

      const user = await User.findOneAndUpdate(
        { walletAddress: walletAddress.toLowerCase() },
        updateData,
        { new: true }
      );

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        success: true,
        message: 'User updated successfully',
        user
      });

    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ message: 'Failed to update user' });
    }
  }

  // 9️⃣ CREATE ADMIN USER
  async createAdmin(req, res) {
    try {
      const { walletAddress, profile } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ message: 'Wallet address required' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ 
        walletAddress: walletAddress.toLowerCase() 
      });

      if (existingUser) {
        // Update existing user to admin
        const admin = await User.findOneAndUpdate(
          { walletAddress: walletAddress.toLowerCase() },
          { 
            role: 'admin', 
            status: 'ACTIVE',
            isApproved: true,
            profile: profile || existingUser.profile
          },
          { new: true }
        );

        await AuditLog.create({
          user: req.walletAddress,
          action: 'ADMIN_CREATED',
          resource: 'admin',
          details: {
            newAdmin: walletAddress,
            performedBy: req.walletAddress,
            timestamp: new Date()
          }
        });

        return res.json({
          success: true,
          message: 'Admin user created successfully',
          admin: {
            walletAddress: admin.walletAddress,
            role: admin.role,
            status: admin.status
          }
        });
      }

      // Create new admin user
      const admin = new User({
        walletAddress: walletAddress.toLowerCase(),
        role: 'admin',
        status: 'ACTIVE',
        isApproved: true,
        profile: profile || {}
      });

      await admin.save();

      await AuditLog.create({
        user: req.walletAddress,
        action: 'ADMIN_CREATED',
        resource: 'admin',
        details: {
          newAdmin: walletAddress,
          performedBy: req.walletAddress,
          timestamp: new Date()
        }
      });

      res.status(201).json({
        success: true,
        message: 'Admin user created successfully',
        admin: {
          walletAddress: admin.walletAddress,
          role: admin.role,
          status: admin.status
        }
      });

    } catch (error) {
      console.error('Create admin error:', error);
      res.status(500).json({ message: 'Failed to create admin' });
    }
  }

  // 🔍 STUDENT MANAGEMENT ENHANCEMENTS
  async getStudentDetails(req, res) {
    try {
      const { wallet } = req.params;
      
      const student = await User.findOne({ 
        walletAddress: wallet.toLowerCase(), 
        role: 'student' 
      })
      .populate('documents')
      .lean();

      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      // Get student's document statistics
      const documentStats = await Document.aggregate([
        { $match: { ownerWallet: wallet.toLowerCase() } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      res.json({
        success: true,
        student: {
          ...student,
          documentStats: documentStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {})
        }
      });
    } catch (error) {
      console.error('Get student details error:', error);
      res.status(500).json({ message: 'Failed to get student details' });
    }
  }

  async updateStudentStatus(req, res) {
    try {
      const { wallet } = req.params;
      const { status, reason } = req.body;

      if (!['ACTIVE', 'DISABLED', 'SUSPENDED'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const student = await User.findOneAndUpdate(
        { walletAddress: wallet.toLowerCase(), role: 'student' },
        { status, statusReason: reason },
        { new: true }
      );

      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      await AuditLog.create({
        user: req.walletAddress,
        action: 'STUDENT_STATUS_UPDATED',
        resource: 'student',
        details: {
          studentWallet: wallet,
          newStatus: status,
          reason,
          performedBy: req.walletAddress
        }
      });

      res.json({
        success: true,
        message: 'Student status updated successfully',
        student: {
          walletAddress: student.walletAddress,
          status: student.status
        }
      });
    } catch (error) {
      console.error('Update student status error:', error);
      res.status(500).json({ message: 'Failed to update student status' });
    }
  }

  async getStudentDocuments(req, res) {
    try {
      const { wallet } = req.params;
      const { page = 1, limit = 10, status } = req.query;
      const skip = (page - 1) * limit;

      let query = { ownerWallet: wallet.toLowerCase() };
      if (status) {
        query.status = status;
      }

      const documents = await Document.find(query)
        .select('-fileHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const totalCount = await Document.countDocuments(query);

      res.json({
        success: true,
        documents,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        }
      });
    } catch (error) {
      console.error('Get student documents error:', error);
      res.status(500).json({ message: 'Failed to get student documents' });
    }
  }

  // 🔍 VERIFIER MANAGEMENT ENHANCEMENTS
  async getVerifierDetails(req, res) {
    try {
      const { wallet } = req.params;
      
      const verifier = await User.findOne({ 
        walletAddress: wallet.toLowerCase(), 
        role: 'verifier' 
      }).lean();

      if (!verifier) {
        return res.status(404).json({ message: 'Verifier not found' });
      }

      // Get verification statistics
      const verificationStats = await Document.aggregate([
        { $match: { verifiedBy: wallet.toLowerCase() } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      // Get recent verification activity
      const recentActivity = await Document.find({ 
        verifiedBy: wallet.toLowerCase() 
      })
      .select('title status verifiedAt')
      .sort({ verifiedAt: -1 })
      .limit(10);

      res.json({
        success: true,
        verifier: {
          ...verifier,
          verificationStats: verificationStats.reduce((acc, stat) => {
            acc[stat._id] = stat.count;
            return acc;
          }, {}),
          recentActivity
        }
      });
    } catch (error) {
      console.error('Get verifier details error:', error);
      res.status(500).json({ message: 'Failed to get verifier details' });
    }
  }

  async updateVerifierStatus(req, res) {
    try {
      const { wallet } = req.params;
      const { status, isApproved, reason } = req.body;

      if (!['ACTIVE', 'DISABLED', 'SUSPENDED', 'PENDING'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const updateData = { status, statusReason: reason };
      if (isApproved !== undefined) {
        updateData.isApproved = isApproved;
      }

      const verifier = await User.findOneAndUpdate(
        { walletAddress: wallet.toLowerCase(), role: 'verifier' },
        updateData,
        { new: true }
      );

      if (!verifier) {
        return res.status(404).json({ message: 'Verifier not found' });
      }

      await AuditLog.create({
        user: req.walletAddress,
        action: 'VERIFIER_STATUS_UPDATED',
        resource: 'verifier',
        details: {
          verifierWallet: wallet,
          newStatus: status,
          isApproved,
          reason,
          performedBy: req.walletAddress
        }
      });

      res.json({
        success: true,
        message: 'Verifier status updated successfully',
        verifier: {
          walletAddress: verifier.walletAddress,
          status: verifier.status,
          isApproved: verifier.isApproved
        }
      });
    } catch (error) {
      console.error('Update verifier status error:', error);
      res.status(500).json({ message: 'Failed to update verifier status' });
    }
  }

  async getVerifierPerformance(req, res) {
    try {
      const { wallet } = req.params;
      const { period = '30d' } = req.query;
      
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const performance = await Document.aggregate([
        {
          $match: {
            verifiedBy: wallet.toLowerCase(),
            verifiedAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$verifiedAt' }
            },
            verified: {
              $sum: { $cond: [{ $eq: ['$status', 'VERIFIED'] }, 1, 0] }
            },
            rejected: {
              $sum: { $cond: [{ $eq: ['$status', 'REJECTED'] }, 1, 0] }
            },
            total: { $sum: 1 }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      res.json({
        success: true,
        performance: {
          period,
          dailyStats: performance,
          summary: {
            totalVerifications: performance.reduce((sum, day) => sum + day.total, 0),
            avgPerDay: (performance.reduce((sum, day) => sum + day.total, 0) / days).toFixed(1)
          }
        }
      });
    } catch (error) {
      console.error('Get verifier performance error:', error);
      res.status(500).json({ message: 'Failed to get verifier performance' });
    }
  }

  // 📊 ADVANCED ANALYTICS
  async getSystemAnalytics(req, res) {
    try {
      const { period = '30d' } = req.query;
      const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // User registration trends
      const userTrends = await User.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            students: {
              $sum: { $cond: [{ $eq: ['$role', 'student'] }, 1, 0] }
            },
            verifiers: {
              $sum: { $cond: [{ $eq: ['$role', 'verifier'] }, 1, 0] }
            }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      // Document verification trends
      const verificationTrends = await Document.aggregate([
        { $match: { verifiedAt: { $gte: startDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$verifiedAt' }
            },
            verified: {
              $sum: { $cond: [{ $eq: ['$status', 'VERIFIED'] }, 1, 0] }
            },
            rejected: {
              $sum: { $cond: [{ $eq: ['$status', 'REJECTED'] }, 1, 0] }
            }
          }
        },
        { $sort: { '_id': 1 } }
      ]);

      res.json({
        success: true,
        analytics: {
          period,
          userTrends,
          verificationTrends
        }
      });
    } catch (error) {
      console.error('Get system analytics error:', error);
      res.status(500).json({ message: 'Failed to get system analytics' });
    }
  }

  // 🔍 SEARCH AND FILTERING
  async searchUsers(req, res) {
    try {
      const { 
        query, 
        role, 
        status, 
        page = 1, 
        limit = 10 
      } = req.query;
      
      const skip = (page - 1) * limit;
      
      // Build search query
      let searchQuery = {};
      
      if (role) {
        searchQuery.role = role;
      }
      
      if (status) {
        searchQuery.status = status;
      }
      
      if (query) {
        searchQuery.$or = [
          { 'profile.name': { $regex: query, $options: 'i' } },
          { 'profile.email': { $regex: query, $options: 'i' } },
          { walletAddress: { $regex: query, $options: 'i' } }
        ];
      }
      
      const users = await User.find(searchQuery)
        .select('walletAddress role status profile createdAt isApproved')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      const totalCount = await User.countDocuments(searchQuery);
      
      res.json({
        success: true,
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / limit),
          totalCount,
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        },
        searchQuery: { query, role, status }
      });
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({ message: 'Failed to search users' });
    }
  }

  // 8️⃣ ADD STUDENT
  async addStudent(req, res) {
    try {
      const { walletAddress, name, email } = req.body;

      if (!walletAddress || !name) {
        return res.status(400).json({ message: 'Wallet address and name are required' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ 
        walletAddress: walletAddress.toLowerCase() 
      });

      if (existingUser) {
        return res.status(400).json({ 
          message: 'User with this wallet address already exists' 
        });
      }

      // Create new student
      const student = new User({
        walletAddress: walletAddress.toLowerCase(),
        role: 'student',
        status: 'ACTIVE',
        profile: {
          name,
          email: email || ''
        },
        createdAt: new Date()
      });

      await student.save();

      // Log creation
      await AuditLog.create({
        user: req.walletAddress,
        action: 'STUDENT_ADDED',
        resource: 'admin',
        details: {
          addedStudent: walletAddress,
          performedBy: req.walletAddress,
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Student added successfully',
        student: {
          walletAddress: student.walletAddress,
          name: student.profile.name,
          email: student.profile.email,
          role: student.role,
          status: student.status
        }
      });

    } catch (error) {
      console.error('Add student error:', error);
      res.status(500).json({ message: 'Failed to add student' });
    }
  }

  // 9️⃣ ADD VERIFIER
  async addVerifier(req, res) {
    try {
      const { walletAddress, name, email, organization } = req.body;

      if (!walletAddress || !name) {
        return res.status(400).json({ message: 'Wallet address and name are required' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ 
        walletAddress: walletAddress.toLowerCase() 
      });

      if (existingUser) {
        return res.status(400).json({ 
          message: 'User with this wallet address already exists' 
        });
      }

      // Create new verifier (auto-approved since admin is adding them)
      const verifier = new User({
        walletAddress: walletAddress.toLowerCase(),
        role: 'verifier',
        status: 'ACTIVE',
        isApproved: true,
        profile: {
          name,
          email: email || '',
          organization: organization || ''
        },
        createdAt: new Date()
      });

      await verifier.save();

      // Log creation
      await AuditLog.create({
        user: req.walletAddress,
        action: 'VERIFIER_ADDED',
        resource: 'admin',
        details: {
          addedVerifier: walletAddress,
          performedBy: req.walletAddress,
          timestamp: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Verifier added successfully',
        verifier: {
          walletAddress: verifier.walletAddress,
          name: verifier.profile.name,
          email: verifier.profile.email,
          organization: verifier.profile.organization,
          role: verifier.role,
          status: verifier.status,
          isApproved: verifier.isApproved
        }
      });

    } catch (error) {
      console.error('Add verifier error:', error);
      res.status(500).json({ message: 'Failed to add verifier' });
    }
  }
}

module.exports = new AdminController();
