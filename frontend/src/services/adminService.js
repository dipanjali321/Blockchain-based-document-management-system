import { adminAPI } from './api';

export const adminService = {
  // User management
  async getAllUsers() {
    try {
      const response = await adminAPI.getAllUsers();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
  },

  async updateUserRole(userData) {
    try {
      const response = await adminAPI.updateUserRole(userData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update user role');
    }
  },

  async getUserDetails(userId) {
    try {
      const response = await adminAPI.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch user details');
    }
  },

  // Student management
  async getStudents() {
    try {
      const response = await adminAPI.getStudents();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch students');
    }
  },

  async removeStudent(walletAddress) {
    try {
      const response = await adminAPI.removeStudent(walletAddress);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to remove student');
    }
  },

  async getStudentDetails(walletAddress) {
    try {
      const response = await adminAPI.get(`/admin/students/${walletAddress}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch student details');
    }
  },

  // Verifier management
  async getVerifierRequests() {
    try {
      const response = await adminAPI.getVerifierRequests();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verifier requests');
    }
  },

  async getVerifiers() {
    try {
      const response = await adminAPI.getVerifiers();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verifiers');
    }
  },

  async approveVerifier(walletAddress) {
    try {
      const response = await adminAPI.approveVerifier(walletAddress);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to approve verifier');
    }
  },

  async rejectVerifier(walletAddress, reason) {
    try {
      const response = await adminAPI.post('/admin/reject-verifier', { walletAddress, reason });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to reject verifier');
    }
  },

  async removeVerifier(walletAddress) {
    try {
      const response = await adminAPI.removeVerifier(walletAddress);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to remove verifier');
    }
  },

  async getVerifierDetails(walletAddress) {
    try {
      const response = await adminAPI.get(`/admin/verifiers/${walletAddress}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verifier details');
    }
  },

  // Document management
  async getAllDocuments() {
    try {
      const response = await adminAPI.getAllDocuments();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch documents');
    }
  },

  async deleteDocument(documentId) {
    try {
      const response = await adminAPI.delete(`/admin/documents/${documentId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete document');
    }
  },

  async updateDocumentStatus(documentId, status) {
    try {
      const response = await adminAPI.put(`/admin/documents/${documentId}`, { status });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update document status');
    }
  },

  // Audit logs
  async getAuditLogs(params = {}) {
    try {
      const response = await adminAPI.getAuditLogs(params);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch audit logs');
    }
  },

  async getAuditLogDetails(logId) {
    try {
      const response = await adminAPI.get(`/admin/audit-logs/${logId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch audit log details');
    }
  },

  // System statistics
  async getSystemStats() {
    try {
      const response = await adminAPI.getSystemStats();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system statistics');
    }
  },

  // System settings
  async getSystemSettings() {
    try {
      const response = await adminAPI.get('/admin/settings');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system settings');
    }
  },

  async updateSystemSettings(settings) {
    try {
      const response = await adminAPI.put('/admin/settings', settings);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update system settings');
    }
  },

  // Export data
  async exportUsers() {
    try {
      const response = await adminAPI.get('/admin/export/users');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to export users');
    }
  },

  async exportDocuments() {
    try {
      const response = await adminAPI.get('/admin/export/documents');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to export documents');
    }
  },

  async exportAuditLogs(params = {}) {
    try {
      const response = await adminAPI.get('/admin/export/audit-logs', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to export audit logs');
    }
  }
};

export default adminService;
