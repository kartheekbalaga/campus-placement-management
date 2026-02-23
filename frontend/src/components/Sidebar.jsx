import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleDashboard } from '../utils/routes.js';

const navByRole = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/students', label: 'Students', icon: '👥' },
    { to: '/companies', label: 'Companies', icon: '🏢' },
    { to: '/drives', label: 'Drives', icon: '📅' },
    { to: '/reports', label: 'Reports', icon: '📈' },
    { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ],
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/profile', label: 'My Profile', icon: '👤' },
    { to: '/companies', label: 'Companies', icon: '🏢' },
    { to: '/applications', label: 'Applications', icon: '📋' },
    { to: '/resume', label: 'Resume', icon: '📄' },
    { to: '/notifications', label: 'Notifications', icon: '🔔' },
  ],
  recruiter: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/profile', label: 'My Profile', icon: '👤' },
    { to: '/jobs', label: 'Job Postings', icon: '📝' },
    { to: '/candidates', label: 'Candidates', icon: '👥' },
    { to: '/interviews', label: 'Interviews', icon: '📅' },
    { to: '/recruiter/settings', label: 'Settings', icon: '⚙️' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const role = user?.role || 'student';
  const links = navByRole[role] || navByRole.student;
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // Close mobile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMobileOpen && !e.target.closest('.sidebar-container')) {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileOpen]);

  const isActive = (path) => {
    if (path.includes('/dashboard')) {
      return location.pathname === path || location.pathname.startsWith(path);
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isMobileOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar-container fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-blue-700 to-blue-900 text-white flex flex-col transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-blue-600">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎓</span>
            <div>
              <h1 className="text-xl font-bold">CampusHire</h1>
              <p className="text-xs text-blue-200 mt-0.5">Campus Placement</p>
            </div>
          </div>
        </div>

        {/* Role Label */}
        <div className="px-6 py-3 border-b border-blue-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
            {roleLabel}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {links.map(({ to, label, icon }) => {
              const active = isActive(to);
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${
                      active
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                    }
                  `}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <span className="text-xl">{icon}</span>
                  <span className="font-medium">{label}</span>
                  {active && (
                    <span className="ml-auto w-2 h-2 bg-white rounded-full"></span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-blue-600">
          <div className="px-4 py-2 mb-2 text-xs text-blue-200">
            <p className="truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              setIsMobileOpen(false);
            }}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
