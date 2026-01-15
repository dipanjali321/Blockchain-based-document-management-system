import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import walletService from '../services/wallet';
import { 
  User, 
  Settings, 
  LogOut, 
  ChevronDown,
  Wallet,
  Globe
} from 'lucide-react';

const Navbar = () => {
  const { isConnected, walletAddress, role, disconnectWallet } = useAuth();
  const [network, setNetwork] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const getNetworkInfo = async () => {
      if (isConnected) {
        const net = await walletService.getNetwork();
        setNetwork(net);
      }
    };
    getNetworkInfo();
  }, [isConnected]);

  const handleLogout = async () => {
    await disconnectWallet();
    navigate('/');
  };

  const getDashboardLink = () => {
    switch (role) {
      case 'student':
        return '/student/dashboard';
      case 'verifier':
        return '/verifier/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/';
    }
  };

  if (!isConnected) {
    return null;
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={getDashboardLink()} className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-primary-600">Blockchain Docs</h1>
              </div>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {/* Network Info */}
            {network && (
              <div className="flex items-center text-sm text-gray-600">
                <Globe className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline">
                  {network.name || `Chain ID: ${network.chainId}`}
                </span>
              </div>
            )}

            {/* Wallet Address */}
            <div className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
              <Wallet className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">
                {walletService.formatAddress(walletAddress)}
              </span>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none"
              >
                <User className="w-5 h-5" />
                <ChevronDown className="w-4 h-4" />
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="py-1">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900 capitalize">{role}</p>
                      <p className="text-xs text-gray-500">{walletAddress}</p>
                    </div>
                    
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowProfile(false)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
