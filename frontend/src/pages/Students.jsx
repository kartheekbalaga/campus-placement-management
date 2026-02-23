import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../services/api.js';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [viewStudent, setViewStudent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchStudents = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .getStudents()
      .then((res) => setStudents(res.data?.data?.students ?? []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load students.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleView = async (id) => {
    try {
      const { data } = await adminApi.getStudentById(id);
      setViewStudent(data.data?.student ?? null);
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to load student.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"? This will also remove their applications.`)) return;
    setDeletingId(id);
    try {
      await adminApi.deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s._id !== id));
      setViewStudent((prev) => (prev?._id === id ? null : prev));
      showMsg('success', 'Student deleted successfully.');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to delete student.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-');

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Students</h1>
        <div className="flex items-center gap-3 text-gray-500">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          Loading students...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Students</h1>
        <p className="text-gray-600 mt-1">Manage all registered students</p>
      </div>

      {message.text && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      {/* View Student Modal */}
      {viewStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Student Profile</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Name</dt><dd className="font-medium">{viewStudent.name}</dd></div>
              <div><dt className="text-gray-500">Email</dt><dd className="font-medium">{viewStudent.email}</dd></div>
              <div><dt className="text-gray-500">Branch</dt><dd className="font-medium">{viewStudent.branch || '-'}</dd></div>
              <div><dt className="text-gray-500">CGPA</dt><dd className="font-medium">{viewStudent.cgpa ?? '-'}</dd></div>
              <div><dt className="text-gray-500">Skills</dt><dd className="font-medium">{viewStudent.skills?.length ? viewStudent.skills.join(', ') : '-'}</dd></div>
              <div><dt className="text-gray-500">Registered</dt><dd className="font-medium">{formatDate(viewStudent.createdAt)}</dd></div>
            </dl>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setViewStudent(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Student List</h2>
        </div>

        {students.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">No students registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CGPA</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skills</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{s.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{s.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{s.branch || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{s.cgpa ?? '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-[200px] truncate">{s.skills?.join(', ') || '-'}</td>
                    <td className="px-6 py-4 text-sm font-medium space-x-2">
                      <button onClick={() => handleView(s._id)} className="text-blue-600 hover:text-blue-900">View</button>
                      <button
                        onClick={() => handleDelete(s._id, s.name)}
                        disabled={deletingId === s._id}
                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                      >
                        {deletingId === s._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
