import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: 'student', label: 'Student', icon: '🎓', description: 'Apply for placements' },
  { value: 'recruiter', label: 'Recruiter', icon: '💼', description: 'Post jobs and hire' },
  { value: 'admin', label: 'Admin', icon: '👤', description: 'Manage system' },
];

export default function Auth() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    branch: '',
    cgpa: '',
    skills: '',
    companyName: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setIsRegister(false);
    setFormData({
      name: '',
      email: '',
      password: '',
      branch: '',
      cgpa: '',
      skills: '',
      companyName: '',
    });
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        const payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: selectedRole,
        };

        if (selectedRole === 'student') {
          if (formData.branch) payload.branch = formData.branch;
          if (formData.cgpa !== '') payload.cgpa = parseFloat(formData.cgpa) || undefined;
          if (formData.skills) {
            payload.skills = formData.skills.split(',').map((s) => s.trim()).filter(Boolean);
          }
        }

        if (selectedRole === 'recruiter' && formData.companyName) {
          payload.companyName = formData.companyName;
        }

        const result = await register(payload);
        if (result.success) {
          const roleDashboard = `/${selectedRole}/dashboard`;
          navigate(roleDashboard, { replace: true });
        } else {
          setError('Registration failed.');
        }
      } else {
        const result = await login(formData.email, formData.password, selectedRole);
        if (result.success) {
          // Redirect to role-specific dashboard
          const roleDashboard = `/${selectedRole}/dashboard`;
          // If coming from a protected route, try to go there first, otherwise use role dashboard
          const redirectTo = from !== '/dashboard' && from !== '/' ? from : roleDashboard;
          navigate(redirectTo, { replace: true });
        } else {
          setError('Invalid email or password.');
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || (isRegister ? 'Registration failed.' : 'Login failed.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🎓</div>
            <h1 className="text-4xl font-bold text-white mb-2">CampusHire</h1>
            <p className="text-blue-100 text-lg">Campus Placement Management System</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {ROLES.map((role) => (
              <button
                key={role.value}
                onClick={() => handleRoleSelect(role.value)}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all hover:scale-105 text-left"
              >
                <div className="text-4xl mb-3">{role.icon}</div>
                <h3 className="text-xl font-semibold text-gray-800 mb-1">{role.label}</h3>
                <p className="text-gray-600 text-sm">{role.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const roleInfo = ROLES.find((r) => r.value === selectedRole);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-6">
            <button
              onClick={() => setSelectedRole(null)}
              className="text-blue-600 hover:text-blue-700 mb-2 text-sm font-medium"
            >
              ← Back to role selection
            </button>
            <div className="text-4xl mb-2">{roleInfo.icon}</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">
              {isRegister ? 'Create Account' : 'Sign In'} as {roleInfo.label}
            </h1>
            <p className="text-gray-600 text-sm">
              {isRegister ? 'Fill in your details to get started' : 'Enter your credentials to continue'}
            </p>
          </div>

          <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                !isRegister
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                isRegister
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && selectedRole !== 'admin' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required={isRegister}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Enter your email"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={isRegister ? 6 : undefined}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Enter your password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </div>

            {isRegister && selectedRole === 'student' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                  <input
                    type="text"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g. CSE, ECE"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CGPA</label>
                  <input
                    type="number"
                    name="cgpa"
                    value={formData.cgpa}
                    onChange={handleChange}
                    min={0}
                    max={10}
                    step={0.01}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g. 8.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g. JavaScript, React, Node.js"
                  />
                  <p className="text-xs text-gray-500 mt-1">Separate skills with commas</p>
                </div>
              </>
            )}

            {isRegister && selectedRole === 'recruiter' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your company name"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors shadow-lg"
            >
              {submitting
                ? isRegister
                  ? 'Creating account...'
                  : 'Signing in...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
