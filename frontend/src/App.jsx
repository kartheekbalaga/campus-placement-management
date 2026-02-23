import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import Companies from './pages/Companies.jsx';
import Students from './pages/Students.jsx';
import Drives from './pages/Drives.jsx';
import Reports from './pages/Reports.jsx';
import JobPostings from './pages/JobPostings.jsx';
import Candidates from './pages/Candidates.jsx';
import Interviews from './pages/Interviews.jsx';
import Applications from './pages/Applications.jsx';
import Profile from './pages/Profile.jsx';
import Resume from './pages/Resume.jsx';
import Notifications from './pages/Notifications.jsx';
import Settings from './pages/Settings.jsx';
import JobDetail from './pages/JobDetail.jsx';
import ApplicationDetail from './pages/ApplicationDetail.jsx';
import Placeholder from './pages/Placeholder.jsx';
import { getRoleDashboard } from './utils/routes.js';

function AppRoutes() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect authenticated users from auth pages to their role dashboard
  const getAuthRedirect = () => {
    if (isAuthenticated && user?.role) {
      return getRoleDashboard(user.role);
    }
    return null;
  };

  return (
    <Routes>
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to={getAuthRedirect() || '/dashboard'} replace /> : <Auth />} 
      />
      <Route 
        path="/register" 
        element={isAuthenticated ? <Navigate to={getAuthRedirect() || '/dashboard'} replace /> : <Auth />} 
      />
      <Route 
        path="/auth" 
        element={isAuthenticated ? <Navigate to={getAuthRedirect() || '/dashboard'} replace /> : <Auth />} 
      />

      {/* Role-specific dashboard routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
      </Route>

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute requiredRole="student">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
      </Route>

      <Route
        path="/recruiter/dashboard"
        element={
          <ProtectedRoute requiredRole="recruiter">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RecruiterDashboard />} />
      </Route>

      {/* General protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to={user?.role ? getRoleDashboard(user.role) : '/login'} replace />} />
        <Route path="dashboard" element={<Navigate to={user?.role ? getRoleDashboard(user.role) : '/login'} replace />} />

        {/* Admin */}
        <Route path="students" element={<ProtectedRoute allowedRoles={['admin']}><Students /></ProtectedRoute>} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<JobDetail />} />
        <Route path="drives" element={<ProtectedRoute allowedRoles={['admin']}><Drives /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute allowedRoles={['admin']}><Reports /></ProtectedRoute>} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin/settings" element={<ProtectedRoute requiredRole="admin"><Settings /></ProtectedRoute>} />
        <Route path="recruiter/settings" element={<ProtectedRoute requiredRole="recruiter"><Settings /></ProtectedRoute>} />

        {/* Student */}
        <Route path="profile" element={<Profile />} />
        <Route path="applications" element={<ProtectedRoute allowedRoles={['student']}><Applications /></ProtectedRoute>} />
        <Route path="applications/:id" element={<ProtectedRoute allowedRoles={['student']}><ApplicationDetail /></ProtectedRoute>} />
        <Route path="resume" element={<ProtectedRoute allowedRoles={['student']}><Resume /></ProtectedRoute>} />
        <Route path="notifications" element={<ProtectedRoute allowedRoles={['student']}><Notifications /></ProtectedRoute>} />

        {/* Recruiter */}
        <Route path="jobs" element={<ProtectedRoute allowedRoles={['recruiter']}><JobPostings /></ProtectedRoute>} />
        <Route path="candidates" element={<ProtectedRoute allowedRoles={['recruiter']}><Candidates /></ProtectedRoute>} />
        <Route path="interviews" element={<ProtectedRoute allowedRoles={['recruiter']}><Interviews /></ProtectedRoute>} />
      </Route>

      <Route 
        path="*" 
        element={
          <Navigate 
            to={isAuthenticated && user?.role ? getRoleDashboard(user.role) : '/login'} 
            replace 
          />
        } 
      />
    </Routes>
  );
}

export default function App() {
  return <AppRoutes />;
}
