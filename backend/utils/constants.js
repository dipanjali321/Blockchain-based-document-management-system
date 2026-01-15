// Application constants
module.exports = {
  // User roles
  ROLES: {
    STUDENT: 'student',
    VERIFIER: 'verifier',
    ADMIN: 'admin'
  },

  // Document statuses
  DOCUMENT_STATUS: {
    UPLOADED: 'uploaded',
    VERIFIED: 'verified',
    REJECTED: 'rejected',
    PENDING: 'pending'
  },

  // Verification results
  VERIFICATION_RESULT: {
    AUTHENTIC: 'Authentic',
    INVALID: 'Invalid'
  },

  // Audit log actions
  AUDIT_ACTIONS: {
    USER_REGISTERED: 'USER_REGISTERED',
    USER_ROLE_UPDATED: 'USER_ROLE_UPDATED',
    DOCUMENT_UPLOADED: 'DOCUMENT_UPLOADED',
    DOCUMENT_SHARED: 'DOCUMENT_SHARED',
    DOCUMENT_VERIFIED: 'DOCUMENT_VERIFIED',
    DOCUMENT_DELETED: 'DOCUMENT_DELETED',
    DOCUMENT_STATUS_UPDATED: 'DOCUMENT_STATUS_UPDATED',
    VERIFIER_APPROVED: 'VERIFIER_APPROVED',
    VERIFIER_REJECTED: 'VERIFIER_REJECTED'
  },

  // File constraints
  FILE_CONSTRAINTS: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    SUPPORTED_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png'
    ]
  },

  // Blockchain networks
  BLOCKCHAIN_NETWORKS: {
    ETHEREUM: 'ethereum',
    POLYGON: 'polygon',
    BSC: 'bsc',
    ARBITRUM: 'arbitrum'
  },

  // IPFS settings
  IPFS_SETTINGS: {
    DEFAULT_GATEWAY: 'https://ipfs.io/ipfs/',
    LOCAL_API: 'http://localhost:5001'
  },

  // Pagination
  PAGINATION: {
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100
  },

  // Cache settings
  CACHE: {
    TTL: 300, // 5 minutes
    KEYS: {
      USER_STATS: 'user_stats:',
      DOCUMENT_LIST: 'document_list:',
      VERIFICATION_HISTORY: 'verification_history:'
    }
  }
};
