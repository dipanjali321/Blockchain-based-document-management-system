import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Wallet, Shield, FileCheck, Users, ArrowRight } from 'lucide-react';

const Landing = () => {
  const { connectWallet, isLoading, error, clearError } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    clearError();
    
    const result = await connectWallet();
    
    if (result.success && !result.role) {
      window.location.href = '/select-role';
    } else if (result.success && result.role) {
      switch (result.role) {
        case 'student':
          window.location.href = '/student/dashboard';
          break;
        case 'verifier':
          window.location.href = '/verifier/dashboard';
          break;
        case 'admin':
          window.location.href = '/admin/dashboard';
          break;
        default:
          window.location.href = '/select-role';
      }
    }
    
    setIsConnecting(false);
  };

  const features = [
    {
      icon: Shield,
      title: 'Blockchain Security',
      description: 'Your documents are secured with blockchain technology, ensuring tamper-proof verification.'
    },
    {
      icon: FileCheck,
      title: 'Instant Verification',
      description: 'Verify document authenticity instantly using cryptographic hash comparison.'
    },
    {
      icon: Users,
      title: 'Role-Based Access',
      description: 'Different roles for students, verifiers, and administrators with controlled access.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">Blockchain Docs</h1>
            </div>
            <button
              onClick={handleConnectWallet}
              disabled={isLoading || isConnecting}
              className="btn btn-primary flex items-center space-x-2"
            >
              <Wallet className="w-5 h-5" />
              <span>
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Secure Document
            <span className="text-primary-600"> Verification</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-600">
            Protect your important documents with blockchain technology. 
            Upload, verify, and share documents with complete security and transparency.
          </p>
          
          <div className="mt-10">
            <button
              onClick={handleConnectWallet}
              disabled={isLoading || isConnecting}
              className="btn btn-primary text-lg px-8 py-4 flex items-center space-x-3 mx-auto"
            >
              <Wallet className="w-6 h-6" />
              <span>
                {isConnecting ? 'Connecting...' : 'Get Started with MetaMask'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg max-w-md mx-auto">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="mt-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Blockchain Docs?</h2>
            <p className="mt-4 text-lg text-gray-600">
              Experience the future of document security with our innovative platform
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="flex justify-center">
                    <div className="p-3 bg-primary-100 rounded-full">
                      <Icon className="w-8 h-8 text-primary-600" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple three-step process to secure your documents
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  1
                </div>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">Connect Wallet</h3>
              <p className="mt-2 text-gray-600">
                Connect your MetaMask wallet to get started
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  2
                </div>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">Upload Documents</h3>
              <p className="mt-2 text-gray-600">
                Upload your documents to IPFS with blockchain verification
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  3
                </div>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">Verify & Share</h3>
              <p className="mt-2 text-gray-600">
                Verify authenticity and share with authorized verifiers
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Blockchain Docs</h3>
            <p className="mt-2 text-gray-600">
              Securing documents with blockchain technology
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
