import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { documentAPI } from '../../services/api';
import { 
  FileText, 
  Share2, 
  Eye, 
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

const MyDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [verifierWallet, setVerifierWallet] = useState('');
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await documentAPI.getMyDocuments();
      if (response.data.success) {
        setDocuments(response.data.documents);
      }
    } catch (error) {
      setError('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = useCallback((document) => {
    setSelectedDocument(document);
    setShowShareModal(true);
    setVerifierWallet('');
    setError('');
  }, []);

  const handleShareSubmit = async (e) => {
    e.preventDefault();
    
    if (!verifierWallet.trim()) {
      setError('Please enter verifier wallet address');
      return;
    }

    setSharing(true);
    setError('');

    try {
      const response = await documentAPI.shareDocument(
        selectedDocument._id,
        verifierWallet.trim()
      );
      
      if (response.data.success) {
        setShowShareModal(false);
        setSelectedDocument(null);
        setVerifierWallet('');
        // Refresh documents
        await fetchDocuments();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to share document';
      setError(errorMessage);
    } finally {
      setSharing(false);
    }
  };

  const getStatusIcon = useCallback((status) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'rejected':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  }, []);

  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const formatDate = useCallback((dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  const formatFileSize = useCallback((bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  if (loading) {
    return (
      <div className="text-center">Loading documents...</div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Documents</h1>
              <p className="mt-2 text-gray-600">
                Manage and track your uploaded documents
              </p>
            </div>
            <Link
              to="/student/upload"
              className="btn btn-primary"
            >
              Upload New Document
            </Link>
          </div>

          {error && !showShareModal && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {documents.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No documents yet</h3>
              <p className="text-gray-600 mb-6">
                Upload your first document to get started with blockchain verification
              </p>
              <Link
                to="/student/upload"
                className="btn btn-primary"
              >
                Upload Document
              </Link>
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
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Uploaded
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Size
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Shared With
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {documents.map((doc) => (
                      <tr key={doc._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getStatusIcon(doc.status)}
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {doc.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {doc.fileName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(doc.status)}`}>
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(doc.createdAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatFileSize(doc.fileSize)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {doc.sharedWith?.length || 0} verifier{(doc.sharedWith?.length || 0) !== 1 ? 's' : ''}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleShare(doc)}
                              className="text-primary-600 hover:text-primary-900"
                              title="Share with verifier"
                            >
                              <Share2 className="w-5 h-5" />
                            </button>
                            <button
                              className="text-gray-600 hover:text-gray-900"
                              title="View details"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Share Modal */}
          {showShareModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Share Document
                </h3>
                
                {selectedDocument && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{selectedDocument.title}</p>
                    <p className="text-sm text-gray-500">{selectedDocument.fileName}</p>
                  </div>
                )}

                <form onSubmit={handleShareSubmit}>
                  <div className="mb-4">
                    <label htmlFor="verifierWallet" className="block text-sm font-medium text-gray-700 mb-2">
                      Verifier Wallet Address
                    </label>
                    <input
                      type="text"
                      id="verifierWallet"
                      value={verifierWallet}
                      onChange={(e) => setVerifierWallet(e.target.value)}
                      className="input"
                      placeholder="0x..."
                      required
                    />
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-600 text-sm">{error}</p>
                    </div>
                  )}

                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowShareModal(false);
                        setSelectedDocument(null);
                        setError('');
                      }}
                      className="btn btn-secondary"
                      disabled={sharing}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={sharing}
                    >
                      {sharing ? 'Sharing...' : 'Share Document'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
    </div>
  );
};

export default React.memo(MyDocuments);
