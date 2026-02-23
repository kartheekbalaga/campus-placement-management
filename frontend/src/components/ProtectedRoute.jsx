import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { decodeToken, getRoleFromToken, isTokenExpired } from '../utils/jwt.js';

export function ProtectedRoute({ children, allowedRoles, requiredRole }) {
  const { user, token, loading, isAuthenticated } = useAuth();
  const location = useLocation();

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

  // Check if token exists
  if (!token || !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Decode token and verify it's not expired
  const decoded = decodeToken(token);
  if (!decoded || isTokenExpired(token)) {
    // Token invalid or expired, clear and redirect
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Get role from token (preferred) or user object
  const userRole = decoded.role || user?.role;

  if (!userRole) {
    // No role found, redirect to login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (requiredRole && userRole !== requiredRole) {
    // Role mismatch - redirect to login
    return <Navigate to="/login" state={{ from: location, message: 'Access denied. Invalid role.' }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // Role not in allowed list - redirect to role-specific dashboard or login
    const roleDashboard = `/${userRole}/dashboard`;
    return <Navigate to={roleDashboard} replace />;
  }

  return children;
}

/**
 * Helper component for role-specific routes
 */
export function RoleProtectedRoute({ children, role }) {
  return <ProtectedRoute requiredRole={role}>{children}</ProtectedRoute>;
}
