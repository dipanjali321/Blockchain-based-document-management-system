import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { verifierAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, 
  CheckCircle, 
  History, 
  FileText,
  Clock,
  AlertCircle,
  Wallet
} from 'lucide-react';

const VerifierDashboard = () => {
  const { walletAddress, isConnected } = useAuth();
  const [stats, setStats] = useState({
    totalPending: 0,
    totalVerified: 0,
    totalRejected: 0,
    myVerifications: 0,
    myVerified: 0,
    myRejected: 0,
    recentActivity: []
  });
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => {
    if (isConnected && walletAddress) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [isConnected, walletAddress]);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, historyResponse, pendingResponse] = await Promise.all([
        verifierAPI.getDashboardStats(),
        verifierAPI.getVerificationHistory(),
        verifierAPI.getDocuments()
      ]);

      if (statsResponse.data.success) {
        setStats(statsResponse.data.stats);
        setRecentVerifications(statsResponse.data.stats.recentActivity || []);
      }

      if (historyResponse.data.success) {
        const verifications = historyResponse.data.history.slice(0, 5);
        setRecentVerifications(verifications);
      }

      if (pendingResponse.data.success) {
        setPendingDocuments(pendingResponse.data.documents.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async () => {
    if (selectedDocuments.length === 0 || !bulkAction) {
      alert('Please select documents and an action');
      return;
    }

    try {
      const response = await verifierAPI.bulkVerifyDocuments({
        documentIds: selectedDocuments,
        decision: bulkAction,
        notes: `Bulk ${bulkAction.toLowerCase()} via dashboard`
      });

      if (response.data.success) {
        alert(`Successfully ${bulkAction.toLowerCase()} ${response.data.summary.successful} documents`);
        setSelectedDocuments([]);
        setBulkAction('');
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Bulk action failed:', error);
      alert('Bulk action failed');
    }
  };

  const toggleDocumentSelection = (documentId) => {
    setSelectedDocuments(prev => 
      prev.includes(documentId) 
        ? prev.filter(id => id !== documentId)
        : [...prev, documentId]
    );
  };

  const statCards = [
    {
      title: 'Pending Documents',
      value: stats.totalPending,
      icon: Clock,
      color: 'orange',
      link: '/verifier/verify'
    },
    {
      title: 'My Verifications',
      value: stats.myVerifications,
      icon: CheckCircle,
      color: 'blue',
      link: '/verifier/history'
    },
    {
      title: 'My Approved',
      value: stats.myVerified,
      icon: CheckCircle,
      color: 'green',
      link: '/verifier/verified'
    },
    {
      title: 'My Rejected',
      value: stats.myRejected,
      icon: FileText,
      color: 'red',
      link: '/verifier/history'
    }
  ];

  if (loading) {
    return (
      <div className="text-center">Loading...</div>
    );
  }

  if (!isConnected || !walletAddress) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Wallet</h2>
            <p className="text-gray-600 mb-6">
              Please connect your wallet to access verifier dashboard
            </p>
            <Link
              to="/"
              className="btn btn-primary"
            >
              Connect Wallet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Verifier Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Verify document authenticity using blockchain technology
        </p>
      </div>

          {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link
              key={index}
              to={stat.link}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-100 rounded-full flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pending Documents Queue */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Clock className="w-5 h-5 text-orange-600 mr-2" />
            Pending Documents (New)
          </h2>
          <Link
            to="/verifier/verify"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View All
          </Link>
        </div>

        {/* Bulk Actions */}
        {pendingDocuments.length > 0 && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  {selectedDocuments.length} documents selected
                </span>
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">Bulk Action</option>
                  <option value="VERIFIED">Approve All</option>
                  <option value="REJECTED">Reject All</option>
                </select>
                <button
                  onClick={handleBulkAction}
                  disabled={selectedDocuments.length === 0 || !bulkAction}
                  className="px-4 py-1 bg-primary-600 text-white rounded-md text-sm hover:bg-primary-700 disabled:opacity-50"
                >
                  Execute
                </button>
              </div>
              <button
                onClick={() => {
                  setSelectedDocuments([]);
                  setBulkAction('');
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}
        
        {pendingDocuments.length > 0 ? (
          <div className="space-y-4">
            {pendingDocuments.map((doc) => (
              <div key={doc.documentId} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedDocuments.includes(doc.documentId)}
                    onChange={() => toggleDocumentSelection(doc.documentId)}
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{doc.title || doc.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Owner: {doc.owner?.slice(0, 8)}...{doc.owner?.slice(-6)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                    PENDING
                  </span>
                  <Link
                    to={`/verifier/verify?documentId=${doc.documentId}`}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    Verify
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No pending documents</p>
            <p className="text-sm text-gray-500 mt-2">
              Documents waiting for verification will appear here
            </p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/verifier/verify"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <Search className="w-5 h-5 text-primary-600 mr-3" />
            <span className="font-medium">Verify Document</span>
          </Link>
          <Link
            to="/verifier/history"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <History className="w-5 h-5 text-primary-600 mr-3" />
            <span className="font-medium">Verification History</span>
          </Link>
          <Link
            to="/verifier/verified"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <CheckCircle className="w-5 h-5 text-primary-600 mr-3" />
            <span className="font-medium">Verified Documents</span>
          </Link>
        </div>
      </div>

      {/* Recent Verifications */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Verifications</h2>
          <Link
            to="/verifier/history"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            View All
          </Link>
        </div>
        
        {recentVerifications.length > 0 ? (
          <div className="space-y-4">
            {recentVerifications.map((verification, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{verification.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Verified on {new Date(verification.verifiedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    verification.result === 'Authentic' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {verification.result}
                  </span>
                  {verification.blockchainTx && (
                    <span className="text-xs text-gray-500">
                      Tx: {verification.blockchainTx.slice(0, 8)}...
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No verifications yet</p>
            <Link
              to="/verifier/verify"
              className="mt-4 inline-flex items-center text-primary-600 hover:text-primary-700"
            >
              Start verifying documents
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifierDashboard;
