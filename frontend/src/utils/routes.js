/**
 * Get role-specific dashboard route
 */
export function getRoleDashboard(role) {
  if (!role) return '/login';
  return `/${role}/dashboard`;
}

/**
 * Check if route requires specific role
 */
export function getRequiredRole(pathname) {
  if (pathname.startsWith('/admin/')) return 'admin';
  if (pathname.startsWith('/student/')) return 'student';
  if (pathname.startsWith('/recruiter/')) return 'recruiter';
  return null;
}
