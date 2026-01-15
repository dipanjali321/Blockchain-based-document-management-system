import { documentAPI } from './api';

export const documentService = {
  // Upload document
  async uploadDocument(documentData) {
    try {
      const response = await documentAPI.upload(documentData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Document upload failed');
    }
  },

  // Get user documents
  async getMyDocuments() {
    try {
      const response = await documentAPI.getMyDocuments();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch documents');
    }
  },

  // Get shared documents
  async getSharedDocuments() {
    try {
      const response = await documentAPI.getSharedDocuments();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch shared documents');
    }
  },

  // Share document with verifier
  async shareDocument(documentId, verifierWallet) {
    try {
      const response = await documentAPI.shareDocument(documentId, verifierWallet);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Document sharing failed');
    }
  },

  // Get student statistics
  async getStudentStats() {
    try {
      const response = await documentAPI.getStudentStats();
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
    }
  },

  // Delete document
  async deleteDocument(documentId) {
    try {
      const response = await documentAPI.delete(`/documents/${documentId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Document deletion failed');
    }
  },

  // Update document
  async updateDocument(documentId, updateData) {
    try {
      const response = await documentAPI.put(`/documents/${documentId}`, updateData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Document update failed');
    }
  },

  // Get document details
  async getDocumentDetails(documentId) {
    try {
      const response = await documentAPI.get(`/documents/${documentId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch document details');
    }
  }
};

export default documentService;
