import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, ShieldCheck, UserX } from 'lucide-react';

const SelectRole = () => {
  const { selectRole, isLoading, error, clearError, walletAddress } = useAuth();
  const navigate = useNavigate();

  const handleRoleSelection = async (role) => {
    clearError();
    
    const result = await selectRole(role);
    
    if (result.success) {
      switch (role) {
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'verifier':
          navigate('/verifier/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    }
  };

  const roles = [
    {
      id: 'student',
      title: 'Student',
      description: 'Upload and manage your documents. Share with verifiers for authentication.',
      icon: GraduationCap,
      color: 'blue',
      features: [
        'Upload documents to IPFS',
        'Blockchain hash verification',
        'Share with verifiers',
        'Track verification status'
      ]
    },
    {
      id: 'verifier',
      title: 'Verifier',
      description: 'Verify document authenticity using blockchain technology.',
      icon: ShieldCheck,
      color: 'green',
      features: [
        'Verify document hashes',
        'Access shared documents',
        'Verification history',
        'Blockchain verification'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-primary-600">Blockchain Docs</h1>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Wallet:</span>
              <span className="text-sm font-medium text-gray-900">
                {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Choose Your Role</h2>
          <p className="mt-4 text-lg text-gray-600">
            Select how you want to use the Blockchain Docs platform
          </p>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => !isLoading && handleRoleSelection(role.id)}
              >
                <div className="flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mx-auto">
                  <Icon className="w-8 h-8 text-primary-600" />
                </div>
                
                <h3 className="mt-4 text-xl font-semibold text-center text-gray-900">
                  {role.title}
                </h3>
                
                <p className="mt-2 text-center text-gray-600">
                  {role.description}
                </p>

                <ul className="mt-6 space-y-2">
                  {role.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-primary-600 rounded-full mr-3"></div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRoleSelection(role.id);
                  }}
                  disabled={isLoading}
                  className="mt-6 w-full btn btn-primary"
                >
                  {isLoading ? 'Selecting...' : `Select ${role.title}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Admin Notice */}
        <div className="mt-12 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start">
            <UserX className="w-6 h-6 text-yellow-600 mt-1 mr-3 flex-shrink-0" />
            <div>
              <h4 className="text-lg font-semibold text-yellow-800">Admin Access</h4>
              <p className="mt-2 text-yellow-700">
                Administrator access is restricted and requires special permissions. 
                Please contact the system administrator if you need admin access.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SelectRole;
