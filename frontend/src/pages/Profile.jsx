import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { userApi } from '../services/api.js';

export default function Profile() {
  const { user, loadUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const initForm = () => ({
    name: user?.name || '',
    branch: user?.branch || '',
    cgpa: user?.cgpa ?? '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : (user?.skills || ''),
    companyName: user?.companyName || '',
  });

  const handleEdit = () => {
    setForm(initForm());
    setEditing(true);
    setMessage({ type: '', text: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = { name: form.name?.trim() };
      if (user?.role === 'student') {
        payload.branch = form.branch?.trim() || null;
        payload.cgpa = form.cgpa === '' ? null : parseFloat(form.cgpa);
        payload.skills = form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [];
      }
      if (user?.role === 'recruiter') payload.companyName = form.companyName?.trim() || null;

      await userApi.updateProfile(payload);
      await loadUser();
      setEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setMessage({ type: '', text: '' });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          <p className="text-gray-600 mt-1">View your profile information</p>
        </div>
        {!editing && (user?.role === 'student' || user?.role === 'recruiter') && (
          <button
            onClick={handleEdit}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Profile Details</h2>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name || ''}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            {user?.role === 'student' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                  <input
                    type="text"
                    name="branch"
                    value={form.branch || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. CSE, ECE"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CGPA</label>
                  <input
                    type="number"
                    name="cgpa"
                    value={form.cgpa ?? ''}
                    onChange={handleChange}
                    min={0}
                    max={10}
                    step={0.01}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. 8.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Skills</label>
                  <input
                    type="text"
                    name="skills"
                    value={form.skills || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. JavaScript, React (comma-separated)"
                  />
                </div>
              </>
            )}
            {user?.role === 'recruiter' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={form.companyName || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70">
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={handleCancel} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><dt className="text-sm text-gray-500">Name</dt><dd className="font-medium text-gray-900">{user?.name || '-'}</dd></div>
              <div><dt className="text-sm text-gray-500">Email</dt><dd className="font-medium text-gray-900">{user?.email || '-'}</dd></div>
              <div><dt className="text-sm text-gray-500">Role</dt><dd className="font-medium text-gray-900 capitalize">{user?.role || '-'}</dd></div>
              {user?.role === 'student' && (
                <>
                  <div><dt className="text-sm text-gray-500">Branch</dt><dd className="font-medium text-gray-900">{user?.branch || '-'}</dd></div>
                  <div><dt className="text-sm text-gray-500">CGPA</dt><dd className="font-medium text-gray-900">{user?.cgpa ?? '-'}</dd></div>
                  <div className="sm:col-span-2"><dt className="text-sm text-gray-500">Skills</dt><dd className="font-medium text-gray-900">{user?.skills?.length ? user.skills.join(', ') : '-'}</dd></div>
                </>
              )}
              {user?.role === 'recruiter' && (
                <div><dt className="text-sm text-gray-500">Company</dt><dd className="font-medium text-gray-900">{user?.companyName || '-'}</dd></div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
