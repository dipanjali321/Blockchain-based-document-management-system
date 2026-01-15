const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

class AuthController {
  async walletLogin(req, res) {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        return res.status(400).json({ message: 'Wallet address required' });
      }

      const normalizedAddress = walletAddress.toLowerCase();
      
      let user = await User.findOne({ walletAddress: normalizedAddress });
      
      if (!user) {
        user = new User({
          walletAddress: normalizedAddress,
          role: null
        });
        await user.save();

        await AuditLog.create({
          user: normalizedAddress,
          action: 'USER_REGISTERED',
          resource: 'auth',
          details: { walletAddress: normalizedAddress }
        });
      }

      res.json({
        wallet: normalizedAddress,
        role: user.role,
        isActive: user.isActive,
        isApproved: user.isApproved
      });

    } catch (error) {
      console.error('Wallet login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  }

  async selectRole(req, res) {
    try {
      const { wallet, role } = req.body;

      if (!wallet || !role) {
        return res.status(400).json({ message: 'Wallet and role required' });
      }

      if (!['student', 'verifier', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }

      const normalizedWallet = wallet.toLowerCase();
      
      const user = await User.findOne({ walletAddress: normalizedWallet });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (role === 'admin') {
        return res.status(403).json({ message: 'Admin role cannot be selected directly' });
      }

      user.role = role;
      await user.save();

      await AuditLog.create({
        user: normalizedWallet,
        action: 'ROLE_SELECTED',
        resource: 'auth',
        details: { role }
      });

      res.json({
        success: true,
        role: role
      });

    } catch (error) {
      console.error('Role selection error:', error);
      res.status(500).json({ message: 'Role selection failed' });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await User.findOne({ walletAddress: req.walletAddress });
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        walletAddress: user.walletAddress,
        role: user.role,
        profile: user.profile,
        settings: user.settings,
        isActive: user.isActive,
        isApproved: user.isApproved
      });

    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Failed to get profile' });
    }
  }

  async updateSettings(req, res) {
    try {
      const { settings } = req.body;
      
      const user = await User.findOneAndUpdate(
        { walletAddress: req.walletAddress },
        { settings },
        { new: true }
      );

      await AuditLog.create({
        user: req.walletAddress,
        action: 'SETTINGS_UPDATED',
        resource: 'profile',
        details: { settings }
      });

      res.json({
        success: true,
        settings: user.settings
      });

    } catch (error) {
      console.error('Update settings error:', error);
      res.status(500).json({ message: 'Failed to update settings' });
    }
  }
}

module.exports = new AuthController();
