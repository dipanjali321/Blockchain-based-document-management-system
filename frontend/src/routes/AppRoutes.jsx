import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Public pages
import Landing from '../pages/Landing';
import SelectRole from '../pages/SelectRole';
import Unauthorized from '../pages/Unauthorized';

// Student pages
import StudentDashboard from '../pages/student/Dashboard';
import UploadDocument from '../pages/student/UploadDocument';
import MyDocuments from '../pages/student/MyDocuments';
import SharedDocuments from '../pages/student/SharedDocuments';
import StudentSettings from '../pages/student/Settings';

// Verifier pages
import VerifierDashboard from '../pages/verifier/Dashboard';
import VerifyDocument from '../pages/verifier/VerifyDocument';
import VerificationHistory from '../pages/verifier/VerificationHistory';
import VerifiedDocuments from '../pages/verifier/VerifiedDocuments';
import VerifierSettings from '../pages/verifier/Settings';

// Admin pages
import AdminDashboard from '../pages/admin/Dashboard';
import UserManagement from '../pages/admin/UserManagement';
import StudentsList from '../pages/admin/StudentsList';
import VerifiersList from '../pages/admin/VerifiersList';
import VerifierRequests from '../pages/admin/VerifierRequests';
import AllDocuments from '../pages/admin/AllDocuments';
import AuditLogs from '../pages/admin/AuditLogs';
import AdminSettings from '../pages/admin/Settings';

// Layout components
import StudentLayout from '../layouts/StudentLayout';
import VerifierLayout from '../layouts/VerifierLayout';
import AdminLayout from '../layouts/AdminLayout';

const AppRoutes = () => {
  const { isConnected, role } = useAuth();

  // Redirect to dashboard if authenticated and no role selected
  const DashboardRedirect = () => {
    if (!isConnected) return <Navigate to="/" replace />;
    if (!role) return <Navigate to="/select-role" replace />;
    
    switch (role) {
      case 'student':
        return <Navigate to="/student/dashboard" replace />;
      case 'verifier':
        return <Navigate to="/verifier/dashboard" replace />;
      case 'admin':
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/select-role" replace />;
    }
  };

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/select-role" element={<SelectRole />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/dashboard" element={<DashboardRedirect />} />

      {/* Student routes */}
      <Route path="/student/*" element={<StudentLayout />}>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="upload" element={<UploadDocument />} />
        <Route path="documents" element={<MyDocuments />} />
        <Route path="shared" element={<SharedDocuments />} />
        <Route path="settings" element={<StudentSettings />} />
        <Route path="" element={<Navigate to="/student/dashboard" replace />} />
      </Route>

      {/* Verifier routes */}
      <Route path="/verifier/*" element={<VerifierLayout />}>
        <Route path="dashboard" element={<VerifierDashboard />} />
        <Route path="verify" element={<VerifyDocument />} />
        <Route path="history" element={<VerificationHistory />} />
        <Route path="verified" element={<VerifiedDocuments />} />
        <Route path="settings" element={<VerifierSettings />} />
        <Route path="" element={<Navigate to="/verifier/dashboard" replace />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin/*" element={<AdminLayout />}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="students" element={<StudentsList />} />
        <Route path="verifiers-list" element={<VerifiersList />} />
        <Route path="verifiers" element={<VerifierRequests />} />
        <Route path="documents" element={<AllDocuments />} />
        <Route path="audit" element={<AuditLogs />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
