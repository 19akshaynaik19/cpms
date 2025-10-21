import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Layout Components
import PublicLayout from './components/layouts/PublicLayout';
import PrivateLayout from './components/layouts/PrivateLayout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Public Pages
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import JobsPage from './pages/public/JobsPage';
import JobDetailsPage from './pages/public/JobDetailsPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentJobs from './pages/student/StudentJobs';
import StudentApplications from './pages/student/StudentApplications';
import StudentSettings from './pages/student/StudentSettings';

// Company Pages
import CompanyDashboard from './pages/company/CompanyDashboard';
import CompanyProfile from './pages/company/CompanyProfile';
import CompanyJobs from './pages/company/CompanyJobs';
import CreateJob from './pages/company/CreateJob';
import EditJob from './pages/company/EditJob';
import JobApplications from './pages/company/JobApplications';
import CompanyAnalytics from './pages/company/CompanyAnalytics';
import CompanySettings from './pages/company/CompanySettings';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCompanies from './pages/admin/AdminCompanies';
import AdminJobs from './pages/admin/AdminJobs';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';

// Shared Pages
import NotificationsPage from './pages/shared/NotificationsPage';
import ChatPage from './pages/shared/ChatPage';
import ProfilePage from './pages/shared/ProfilePage';

// Error Pages
import NotFoundPage from './pages/error/NotFoundPage';
import UnauthorizedPage from './pages/error/UnauthorizedPage';
import ServerErrorPage from './pages/error/ServerErrorPage';

// Route Guards
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleBasedRoute from './components/auth/RoleBasedRoute';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailsPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>

        {/* Auth Routes */}
        <Route path="/auth" element={<PublicLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password/:token" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <PrivateLayout />
            </ProtectedRoute>
          }
        >
          {/* Student Routes */}
          <Route
            path="student"
            element={
              <RoleBasedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </RoleBasedRoute>
            }
          />
          <Route
            path="student/profile"
            element={
              <RoleBasedRoute allowedRoles={['student']}>
                <StudentProfile />
              </RoleBasedRoute>
            }
          />
          <Route
            path="student/jobs"
            element={
              <RoleBasedRoute allowedRoles={['student']}>
                <StudentJobs />
              </RoleBasedRoute>
            }
          />
          <Route
            path="student/applications"
            element={
              <RoleBasedRoute allowedRoles={['student']}>
                <StudentApplications />
              </RoleBasedRoute>
            }
          />
          <Route
            path="student/settings"
            element={
              <RoleBasedRoute allowedRoles={['student']}>
                <StudentSettings />
              </RoleBasedRoute>
            }
          />

          {/* Company Routes */}
          <Route
            path="company"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CompanyDashboard />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/profile"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CompanyProfile />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/jobs"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CompanyJobs />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/jobs/new"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CreateJob />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/jobs/:id/edit"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <EditJob />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/jobs/:id/applications"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <JobApplications />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/analytics"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CompanyAnalytics />
              </RoleBasedRoute>
            }
          />
          <Route
            path="company/settings"
            element={
              <RoleBasedRoute allowedRoles={['company']}>
                <CompanySettings />
              </RoleBasedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="admin"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </RoleBasedRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </RoleBasedRoute>
            }
          />
          <Route
            path="admin/companies"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminCompanies />
              </RoleBasedRoute>
            }
          />
          <Route
            path="admin/jobs"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminJobs />
              </RoleBasedRoute>
            }
          />
          <Route
            path="admin/analytics"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminAnalytics />
              </RoleBasedRoute>
            }
          />
          <Route
            path="admin/settings"
            element={
              <RoleBasedRoute allowedRoles={['admin']}>
                <AdminSettings />
              </RoleBasedRoute>
            }
          />

          {/* Shared Protected Routes */}
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="chat/:id" element={<ChatPage />} />
          <Route path="profile" element={<ProfilePage />} />

          {/* Dashboard Root Redirect */}
          <Route
            index
            element={
              user ? (
                <Navigate
                  to={`/dashboard/${user.role}`}
                  replace
                />
              ) : (
                <Navigate to="/auth/login" replace />
              )
            }
          />
        </Route>

        {/* Error Routes */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/server-error" element={<ServerErrorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;