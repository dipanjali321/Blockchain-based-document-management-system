import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  FileText, 
  Shield, 
  Activity,
  Wallet,
  Plus,
  UserPlus
} from 'lucide-react';

const AdminDashboard = () => {
  const { walletAddress, isConnected } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    students: 0,
    verifiers: 0,
    pendingVerifiers: 0,
    documents: 0
  });
  const [loading, setLoading] = useState(true);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddVerifierModal, setShowAddVerifierModal] = useState(false);
  const [addStudentForm, setAddStudentForm] = useState({
    walletAddress: '',
    name: '',
    email: ''
  });
  const [addVerifierForm, setAddVerifierForm] = useState({
    walletAddress: '',
    name: '',
    email: '',
    organization: ''
  });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  useEffect(() => {
    if (isConnected && walletAddress) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [isConnected, walletAddress]);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getSystemStats();
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setAdding(true);
    setAddError('');

    try {
      const response = await adminAPI.addStudent(addStudentForm);
      if (response.data.success) {
        setShowAddStudentModal(false);
        setAddStudentForm({ walletAddress: '', name: '', email: '' });
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      setAddError(error.response?.data?.message || 'Failed to add student');
    } finally {
      setAdding(false);
    }
  };

  const handleAddVerifier = async (e) => {
    e.preventDefault();
    setAdding(true);
    setAddError('');

    try {
      const response = await adminAPI.addVerifier(addVerifierForm);
      if (response.data.success) {
        setShowAddVerifierModal(false);
        setAddVerifierForm({ walletAddress: '', name: '', email: '', organization: '' });
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      setAddError(error.response?.data?.message || 'Failed to add verifier');
    } finally {
      setAdding(false);
    }
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'blue',
      link: '/admin/users',
      subtitle: `${stats.students} students, ${stats.verifiers} verifiers`
    },
    {
      title: 'Pending Verifiers',
      value: stats.pendingVerifiers,
      icon: Shield,
      color: 'orange',
      link: '/admin/verifier-requests',
      subtitle: 'Awaiting approval'
    },
    {
      title: 'Total Documents',
      value: stats.documents,
      icon: FileText,
      color: 'green',
      link: '/admin/documents',
      subtitle: 'System-wide'
    },
    {
      title: 'System Health',
      value: 'OK',
      icon: Activity,
      color: 'purple',
      link: '/admin/audit'
    }
  ];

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

  if (!isConnected || !walletAddress) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
          <div className="text-center">
            <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Admin Wallet</h2>
            <p className="text-gray-600 mb-6">
              Please connect your admin wallet to access dashboard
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
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        
        <div className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="mt-2 text-gray-600">
              Manage users, documents, and system operations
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
                      {stat.subtitle && (
                        <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                      )}
                    </div>
                    <div className={`w-12 h-12 bg-${stat.color}-100 rounded-full flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowAddStudentModal(true)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Student
                </button>
                <button
                  onClick={() => setShowAddVerifierModal(true)}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Verifier
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                to="/admin/students"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <Users className="w-5 h-5 text-primary-600 mr-3" />
                <span className="font-medium">Students ({stats.students})</span>
              </Link>
              <Link
                to="/admin/verifier-requests"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <Shield className="w-5 h-5 text-primary-600 mr-3" />
                <span className="font-medium">Pending Verifiers ({stats.pendingVerifiers})</span>
              </Link>
              <Link
                to="/admin/verifiers"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <Shield className="w-5 h-5 text-primary-600 mr-3" />
                <span className="font-medium">All Verifiers ({stats.verifiers})</span>
              </Link>
              <Link
                to="/admin/audit"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <Activity className="w-5 h-5 text-primary-600 mr-3" />
                <span className="font-medium">Audit Logs</span>
              </Link>
            </div>
          </div>

          {/* System Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* User Distribution */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">User Distribution</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Students</span>
                  <span className="font-semibold">{stats.students}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Active Verifiers</span>
                  <span className="font-semibold">{stats.verifiers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Pending Verifiers</span>
                  <span className="font-semibold text-orange-600">{stats.pendingVerifiers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Users</span>
                  <span className="font-semibold">{stats.totalUsers}</span>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Documents</span>
                  <span className="font-semibold">{stats.documents}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">System Health</span>
                  <span className="font-semibold text-green-600">OK</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Admin Access</span>
                  <span className="font-semibold text-green-600">Active</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Security</span>
                  <span className="font-semibold text-green-600">Enabled</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-md p-6 mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">System Overview</h2>
              <Link
                to="/admin/audit"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View Audit Logs
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900">User Management</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Manage user roles and permissions
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Document Oversight</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Monitor all document activities
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Activity className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Audit & Compliance</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Track system activities and maintain compliance
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Student</h3>
            
            <form onSubmit={handleAddStudent}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wallet Address
                </label>
                <input
                  type="text"
                  value={addStudentForm.walletAddress}
                  onChange={(e) => setAddStudentForm(prev => ({ ...prev, walletAddress: e.target.value }))}
                  placeholder="0x..."
                  className="input"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={addStudentForm.name}
                  onChange={(e) => setAddStudentForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Student name"
                  className="input"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={addStudentForm.email}
                  onChange={(e) => setAddStudentForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="student@example.com"
                  className="input"
                />
              </div>

              {addError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{addError}</p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddStudentModal(false);
                    setAddStudentForm({ walletAddress: '', name: '', email: '' });
                    setAddError('');
                  }}
                  className="btn btn-secondary"
                  disabled={adding}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={adding}
                >
                  {adding ? 'Adding...' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Verifier Modal */}
      {showAddVerifierModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Verifier</h3>
            
            <form onSubmit={handleAddVerifier}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Wallet Address
                </label>
                <input
                  type="text"
                  value={addVerifierForm.walletAddress}
                  onChange={(e) => setAddVerifierForm(prev => ({ ...prev, walletAddress: e.target.value }))}
                  placeholder="0x..."
                  className="input"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={addVerifierForm.name}
                  onChange={(e) => setAddVerifierForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Verifier name"
                  className="input"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={addVerifierForm.email}
                  onChange={(e) => setAddVerifierForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="verifier@example.com"
                  className="input"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization (Optional)
                </label>
                <input
                  type="text"
                  value={addVerifierForm.organization}
                  onChange={(e) => setAddVerifierForm(prev => ({ ...prev, organization: e.target.value }))}
                  placeholder="Organization name"
                  className="input"
                />
              </div>

              {addError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{addError}</p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddVerifierModal(false);
                    setAddVerifierForm({ walletAddress: '', name: '', email: '', organization: '' });
                    setAddError('');
                  }}
                  className="btn btn-secondary"
                  disabled={adding}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={adding}
                >
                  {adding ? 'Adding...' : 'Add Verifier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
