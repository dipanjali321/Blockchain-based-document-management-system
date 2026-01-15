import React, { useState, useEffect } from 'react';
import { verifierAPI } from '../../services/api';
import { 
  History, 
  CheckCircle, 
  XCircle,
  Calendar,
  FileText,
  ExternalLink,
  Filter
} from 'lucide-react';

const VerificationHistory = () => {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchVerificationHistory();
  }, []);

  const fetchVerificationHistory = async () => {
    try {
      const response = await verifierAPI.getVerificationHistory();
      if (response.data.success) {
        setVerifications(response.data.history);
      }
    } catch (err) {
      console.error('Failed to fetch verification history:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredVerifications = verifications.filter(verification => {
    if (filter === 'all') return true;
    return verification.result.toLowerCase() === filter;
  });

  const getStatusIcon = (result) => {
    return result === 'Authentic' 
      ? <CheckCircle className="w-5 h-5 text-green-600" />
      : <XCircle className="w-5 h-5 text-red-600" />;
  };

  const getStatusColor = (result) => {
    return result === 'Authentic'
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatHash = (hash) => {
    if (!hash) return 'N/A';
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  if (loading) {
    return (
      <div className="text-center">Loading verification history...</div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Verification History</h1>
        <p className="mt-2 text-gray-600">
          View all document verifications you have performed
        </p>
      </div>

          {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Filter className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter:</span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      filter === 'all'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All ({verifications.length})
                  </button>
                  <button
                    onClick={() => setFilter('authentic')}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      filter === 'authentic'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Authentic ({verifications.filter(v => v.result === 'Authentic').length})
                  </button>
                  <button
                    onClick={() => setFilter('invalid')}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      filter === 'invalid'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Invalid ({verifications.filter(v => v.result === 'Invalid').length})
                  </button>
                </div>
              </div>
            </div>
          </div>

          {filteredVerifications.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <History className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {filter === 'all' ? 'No verification history' : `No ${filter} verifications`}
              </h3>
              <p className="text-gray-600">
                {filter === 'all' 
                  ? 'You haven\'t verified any documents yet. Start verifying to see your history here.'
                  : `No ${filter} verifications found. Try changing the filter.`
                }
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Document
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Result
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Verified At
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Document Hash
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Blockchain Tx
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredVerifications.map((verification, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getStatusIcon(verification.result)}
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {verification.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                Document ID: {verification.documentId?.slice(0, 8)}...
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(verification.result)}`}>
                            {verification.result}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(verification.verifiedAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-mono text-gray-500">
                            {formatHash(verification.fileHash)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {verification.blockchainTx ? (
                            <a
                              href={`https://etherscan.io/tx/${verification.blockchainTx}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:text-primary-900 text-sm font-mono flex items-center"
                            >
                              {formatHash(verification.blockchainTx)}
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </a>
                          ) : (
                            <span className="text-gray-400 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            className="text-primary-600 hover:text-primary-900"
                            title="View details"
                          >
                            <FileText className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Statistics */}
          {verifications.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <History className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Verifications</p>
                    <p className="text-2xl font-bold text-gray-900">{verifications.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Authentic Documents</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {verifications.filter(v => v.result === 'Authentic').length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Invalid Documents</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {verifications.filter(v => v.result === 'Invalid').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
    </div>
  );
};

export default VerificationHistory;
