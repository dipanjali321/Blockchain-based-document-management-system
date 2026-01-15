import { verifierAPI } from './api';

export const verifierService = {
  // Verify document
  async verifyDocument(documentData) {
    try {
      const response = await verifierAPI.verifyDocument(documentData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Document verification failed');
    }
  },

  // Get verification history
  async getVerificationHistory() {
    try {
      const response = await verifierAPI.getVerificationHistory();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verification history');
    }
  },

  // Get verified documents
  async getVerifiedDocuments() {
    try {
      const response = await verifierAPI.getVerifiedDocuments();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verified documents');
    }
  },

  // Get verification statistics
  async getVerificationStats() {
    try {
      const response = await verifierAPI.get('/verify/stats');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch verification statistics');
    }
  },

  // Get pending verifications
  async getPendingVerifications() {
    try {
      const response = await verifierAPI.get('/verify/pending');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch pending verifications');
    }
  },

  // Update verification status
  async updateVerificationStatus(verificationId, status) {
    try {
      const response = await verifierAPI.put(`/verify/${verificationId}`, { status });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update verification status');
    }
  }
};

export default verifierService;
