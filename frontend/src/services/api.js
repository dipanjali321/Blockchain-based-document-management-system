import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add wallet address to headers if available
api.interceptors.request.use((config) => {
  const walletAddress = localStorage.getItem('walletAddress');
  if (walletAddress) {
    config.headers['x-wallet-address'] = walletAddress;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('walletAddress');
      localStorage.removeItem('userRole');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  walletLogin: (walletAddress) => api.post('/auth/wallet-login', { walletAddress }),
  selectRole: (wallet, role) => api.post('/auth/select-role', { wallet, role }),
  getProfile: () => api.get('/auth/profile'),
  updateSettings: (settings) => api.put('/auth/settings', { settings }),
};

export const documentAPI = {
  upload: (data) => api.post('/documents/upload', data),
  getMyDocuments: () => api.get('/documents/my'),
  getSharedDocuments: () => api.get('/documents/shared'),
  shareDocument: (documentId, verifierWallet) => 
    api.post('/documents/share', { documentId, verifierWallet }),
  getStudentStats: () => api.get('/documents/stats'),
};

export const verifierAPI = {
  verifyDocument: (data) => api.post('/verify/verify', data),
  bulkVerifyDocuments: (data) => api.post('/verify/bulk-verify', data),
  verifyDocumentNew: (data) => api.post('/verify/verify-document', data),
  getDocuments: () => api.get('/verify/documents'),
  getPendingDocuments: () => api.get('/verify/pending-documents'),
  getVerificationHistory: () => api.get('/verify/history'),
  getVerifiedDocuments: () => api.get('/verify/verified-documents'),
  getDashboardStats: () => api.get('/verify/dashboard-stats'),
  updateSettings: (settings) => api.put('/verify/settings', { settings }),
};

export const adminAPI = {
  // 1️⃣ ADMIN DASHBOARD
  getSystemStats: () => api.get('/admin/stats'),
  
  // 2️⃣ VERIFIER MANAGEMENT
  getVerifierRequests: () => api.get('/admin/verifier-requests'),
  approveVerifier: (wallet) => api.post('/admin/approve-verifier', { wallet }),
  addVerifier: (data) => api.post('/admin/add-verifier', data),
  getVerifiers: () => api.get('/admin/verifiers'),
  removeVerifier: (wallet) => api.delete(`/admin/remove-verifier/${wallet}`),
  
  // 3️⃣ STUDENT MANAGEMENT
  getStudents: () => api.get('/admin/students'),
  addStudent: (data) => api.post('/admin/add-student', data),
  removeStudent: (wallet) => api.delete(`/admin/remove-student/${wallet}`),
  
  // 4️⃣ SYSTEM MONITORING
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  
  // Legacy for backward compatibility
  getAllUsers: () => api.get('/admin/users'),
  updateUserRole: (data) => api.put('/admin/user-role', data),
  getAllDocuments: () => api.get('/admin/all-documents'),
};

export default api;
