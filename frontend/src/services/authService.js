import { authAPI } from './api';

export const authService = {
  // Wallet authentication
  async walletLogin(walletAddress) {
    try {
      const response = await authAPI.walletLogin({ walletAddress });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Authentication failed');
    }
  },

  // Role selection
  async selectRole(wallet, role) {
    try {
      const response = await authAPI.selectRole({ wallet, role });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Role selection failed');
    }
  },

  // Get user profile
  async getProfile() {
    try {
      const response = await authAPI.getProfile();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get profile');
    }
  },

  // Update user settings
  async updateSettings(settings) {
    try {
      const response = await authAPI.updateSettings(settings);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Settings update failed');
    }
  },

  // Logout
  logout() {
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!localStorage.getItem('walletAddress');
  },

  // Get stored wallet address
  getStoredWallet() {
    return localStorage.getItem('walletAddress');
  },

  // Get stored role
  getStoredRole() {
    return localStorage.getItem('userRole');
  },

  // Store auth data
  storeAuthData(walletAddress, role) {
    localStorage.setItem('walletAddress', walletAddress);
    if (role) {
      localStorage.setItem('userRole', role);
    }
  },

  // Clear auth data
  clearAuthData() {
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');
  }
};

export default authService;
