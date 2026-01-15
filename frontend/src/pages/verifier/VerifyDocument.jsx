import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { verifierAPI } from '../../services/api';
import { 
  Search, 
  FileText, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Shield,
  Clock
} from 'lucide-react';

const VerifyDocument = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const documentId = searchParams.get('documentId');
  
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingDocuments();
    
    if (documentId) {
      // If documentId is provided, find and select that document
      fetchAndSelectDocument(documentId);
    }
  }, [documentId]);

  const fetchPendingDocuments = async () => {
    try {
      const response = await verifierAPI.getDocuments();
      if (response.data.success) {
        setPendingDocuments(response.data.documents);
      }
    } catch (error) {
      console.error('Failed to fetch pending documents:', error);
      setError('Failed to load pending documents');
    } finally {
      setLoading(false);
    }
  };

  const fetchAndSelectDocument = async (docId) => {
    try {
      const response = await verifierAPI.getDocuments();
      if (response.data.success) {
        const doc = response.data.documents.find(d => d.documentId === docId);
        if (doc) {
          setSelectedDocument(doc);
        }
      }
    } catch (error) {
      console.error('Failed to fetch document:', error);
    }
  };

  const handleDocumentSelect = (document) => {
    setSelectedDocument(document);
    setError('');
    setVerificationResult(null);
    
    // Update URL to include documentId
    navigate(`/verifier/verify?documentId=${document.documentId}`, { replace: true });
  };

  const handleVerify = async (decision) => {
    if (!selectedDocument) {
      setError('Please select a document to verify');
      return;
    }

    setVerifying(true);
    setError('');
    setVerificationResult(null);

    try {
      const response = await verifierAPI.verifyDocument({
        documentId: selectedDocument.documentId,
        decision: decision
      });
      
      if (response.data.success) {
        setVerificationResult(response.data.verification);
        // Remove verified document from pending list
        setPendingDocuments(prev => prev.filter(doc => doc.documentId !== selectedDocument.documentId));
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Verification failed';
      setError(errorMessage);
    } finally {
      setVerifying(false);
    }
  };

  const resetVerification = () => {
    setSelectedDocument(null);
    setVerificationResult(null);
    setError('');
    navigate('/verifier/verify', { replace: true });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="text-center">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Verify Document</h1>
            <p className="mt-2 text-gray-600">
              Verify document authenticity using blockchain technology
            </p>
          </div>

          <div className="max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Pending Documents List */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-6">
                  <Clock className="w-5 h-5 text-orange-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Pending Documents</h2>
                </div>

                {pendingDocuments.length > 0 ? (
                  <div className="space-y-3">
                    {pendingDocuments.map((doc) => (
                      <div
                        key={doc.documentId}
                        onClick={() => handleDocumentSelect(doc)}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedDocument?.documentId === doc.documentId
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{doc.title || doc.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Owner: {doc.owner?.slice(0, 8)}...{doc.owner?.slice(-6)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatFileSize(doc.fileSize)} • {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="ml-3">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                              PENDING
                            </span>
                          </div>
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

              {/* Verification Panel */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Verification Panel
                  </h2>
                  <p className="text-gray-600">
                    {selectedDocument 
                      ? 'Review the document details and verify its authenticity.'
                      : 'Select a document from the pending list to begin verification.'
                    }
                  </p>
                </div>

                {selectedDocument ? (
                  <div className="space-y-6">
                    {/* Document Details */}
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-3">Document Details</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">{selectedDocument.title || selectedDocument.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Owner:</span>
                          <span className="font-mono text-sm">
                            {selectedDocument.owner?.slice(0, 8)}...{selectedDocument.owner?.slice(-6)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Size:</span>
                          <span className="font-medium">{formatFileSize(selectedDocument.fileSize)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">{selectedDocument.mimeType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Uploaded:</span>
                          <span className="font-medium">
                            {new Date(selectedDocument.uploadedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {error && (
                      <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
                        <p className="text-red-600">{error}</p>
                      </div>
                    )}

                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => handleVerify('REJECTED')}
                        disabled={verifying}
                        className="btn btn-secondary flex items-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white"
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        {verifying ? 'Processing...' : 'Reject'}
                      </button>
                      <button
                        onClick={() => handleVerify('VERIFIED')}
                        disabled={verifying}
                        className="btn btn-primary flex items-center px-6 py-3"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {verifying ? 'Processing...' : 'Approve'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No document selected</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Choose a document from the pending list to verify
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Verification Result */}
            {verificationResult && (
              <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-6">
                  <Shield className="w-6 h-6 text-primary-600 mr-3" />
                  <h2 className="text-xl font-semibold text-gray-900">Verification Result</h2>
                </div>

                <div className={`p-6 rounded-lg border-2 ${
                  verificationResult.status === 'VERIFIED'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center mb-4">
                    {verificationResult.status === 'VERIFIED' ? (
                      <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                    ) : (
                      <XCircle className="w-8 h-8 text-red-600 mr-3" />
                    )}
                    <h3 className={`text-xl font-semibold ${
                      verificationResult.status === 'VERIFIED'
                        ? 'text-green-900'
                        : 'text-red-900'
                    }`}>
                      {verificationResult.status === 'VERIFIED' ? 'Authentic Document' : 'Invalid Document'}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Verified At:</span>
                      <span className="font-medium">
                        {new Date(verificationResult.verifiedAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Verification Details</h4>
                  <p className="text-blue-800 text-sm">
                    {verificationResult.status === 'VERIFIED'
                      ? 'This document has been successfully verified against the blockchain record. The document hash matches the original stored hash, confirming its authenticity and integrity.'
                      : 'This document could not be verified. The document hash does not match the record in the blockchain, indicating that the document may have been altered or is not the original version.'}
                  </p>
                </div>

                <div className="mt-6 flex justify-center">
                  <button
                    onClick={resetVerification}
                    className="btn btn-secondary"
                  >
                    Verify Another Document
                  </button>
                </div>
              </div>
            )}

            {/* Information Section */}
            <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="font-semibold text-gray-900 mb-3">How Verification Works</h3>
              <ol className="space-y-2 text-sm text-gray-700">
                <li>1. Select a document from the pending verification queue</li>
                <li>2. The system fetches the document hash from the database</li>
                <li>3. The hash is compared with the blockchain record</li>
                <li>4. If hashes match, the document is verified as authentic</li>
                <li>5. The verification result is recorded and the document status is updated</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyDocument;
