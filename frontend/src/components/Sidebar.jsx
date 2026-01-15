import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard,
  Upload,
  FileText,
  Share2,
  Settings,
  LogOut,
  Search,
  History,
  CheckCircle,
  Users,
  Shield,
  Activity,
  Database,
  Key
} from 'lucide-react';

const Sidebar = () => {
  const { role, disconnectWallet } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const studentLinks = [
    { path: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/student/upload', label: 'Upload Document', icon: Upload },
    { path: '/student/documents', label: 'My Documents', icon: FileText },
    { path: '/student/shared', label: 'Shared Documents', icon: Share2 },
    { path: '/student/settings', label: 'Settings', icon: Settings },
  ];

  const verifierLinks = [
    { path: '/verifier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/verifier/verify', label: 'Verify Document', icon: Search },
    { path: '/verifier/history', label: 'Verification History', icon: History },
    { path: '/verifier/verified', label: 'Verified Documents', icon: CheckCircle },
    { path: '/verifier/settings', label: 'Settings', icon: Settings },
  ];

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/users', label: 'User Management', icon: Users },
    { path: '/admin/students', label: 'Students', icon: Users },
    { path: '/admin/verifiers-list', label: 'Verifiers', icon: Shield },
    { path: '/admin/verifiers', label: 'Verifier Requests', icon: Shield },
    { path: '/admin/documents', label: 'All Documents', icon: Database },
    { path: '/admin/audit', label: 'Audit Logs', icon: Activity },
    { path: '/admin/settings', label: 'System Settings', icon: Key },
  ];

  const getLinks = () => {
    switch (role) {
      case 'student':
        return studentLinks;
      case 'verifier':
        return verifierLinks;
      case 'admin':
        return adminLinks;
      default:
        return [];
    }
  };

  const handleLogout = () => {
    disconnectWallet();
  };

  if (!role) {
    return null;
  }

  return (
    <div className="w-64 bg-white shadow-lg h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-800 capitalize">
          {role} Portal
        </h2>
      </div>

      <nav className="mt-6">
        <div className="px-4 space-y-1">
          {getLinks().map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`sidebar-item ${isActive(link.path) ? 'active' : ''}`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
