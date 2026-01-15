import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, 
  Trash2, 
  Calendar,
  CheckCircle,
  Wallet
} from 'lucide-react';

const VerifiersList = () => {
  const { walletAddress, isConnected } = useAuth();
  const [verifiers, setVerifiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    if (isConnected && walletAddress) {
      fetchVerifiers();
    } else {
      setLoading(false);
    }
  }, [isConnected, walletAddress]);

  const fetchVerifiers = async () => {
    try {
      const response = await adminAPI.getVerifiers();
      if (response.data.success) {
        setVerifiers(response.data.verifiers);
      }
    } catch (error) {
      setError('Failed to fetch verifiers');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveVerifier = async (wallet) => {
    if (!window.confirm('Are you sure you want to disable this verifier? This action cannot be undone.')) {
      return;
    }

    setRemoving(true);
    setError('');

    try {
      const response = await adminAPI.removeVerifier(wallet);
      if (response.data.success) {
        // Remove from list
        setVerifiers(prev => prev.filter(v => v.walletAddress !== wallet));
        alert('Verifier disabled successfully');
      }
    } catch (error) {
      setError('Failed to disable verifier');
    } finally {
      setRemoving(false);
    }
  };

  const formatAddress = (address) => `${address.slice(0, 6)}...${address.slice(-4)}`;
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 p-8">
            <div className="text-center">Loading verifiers...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!isConnected || !walletAddress) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Admin Wallet</h2>
            <p className="text-gray-600 mb-6">
              Please connect your admin wallet to access verifier management
            </p>
            <a href="/" className="btn btn-primary">
              Connect Wallet
            </a>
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
            <h1 className="text-3xl font-bold text-gray-900">Verifiers Management</h1>
            <p className="mt-2 text-gray-600">View and manage all registered verifiers</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {verifiers.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Verifiers Found</h3>
              <p className="text-gray-600">No verifiers have registered yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verifier</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Wallet Address</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {verifiers.map((verifier) => (
                      <tr key={verifier.walletAddress} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              verifier.isApproved 
                                ? 'bg-green-100' 
                                : 'bg-orange-100'
                            }`}>
                              <Shield className={`w-5 h-5 ${
                                verifier.isApproved 
                                  ? 'text-green-600' 
                                  : 'text-orange-600'
                              }`} />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {verifier.profile?.name || 'Unnamed Verifier'}
                              </div>
                              <div className="text-sm text-gray-500 font-mono">
                                {formatAddress(verifier.walletAddress)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                          {formatAddress(verifier.walletAddress)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(verifier.createdAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              verifier.status === 'ACTIVE' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-orange-100 text-orange-800'
                            }`}>
                              {verifier.status}
                            </span>
                            {verifier.isApproved && (
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approved
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleRemoveVerifier(verifier.walletAddress)}
                            disabled={removing}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            {removing ? 'Disabling...' : 'Disable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifiersList;
