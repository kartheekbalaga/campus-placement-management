import { useState, useEffect } from 'react';
import { applicationsApi } from '../services/api.js';

const STATUS_COLORS = {
  Applied: 'bg-yellow-100 text-yellow-800',
  Shortlisted: 'bg-blue-100 text-blue-800',
  Interview: 'bg-purple-100 text-purple-800',
  Selected: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [detailApp, setDetailApp] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = filter !== 'All' ? { status: filter } : {};
    applicationsApi
      .getApplications(params)
      .then((res) => {
        if (!cancelled) setApplications(res.data?.data?.applications ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load applications.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [filter]);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await applicationsApi.deleteApplication(id);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      setDetailApp((prev) => (prev?._id === id ? null : prev));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to withdraw.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Applications</h1>
        <p className="text-gray-600 mt-1">Track your job applications</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Application Detail Modal */}
      {detailApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Details</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Company</dt><dd className="font-medium">{detailApp.companyId?.companyName || 'N/A'}</dd></div>
              <div><dt className="text-gray-500">Role</dt><dd className="font-medium">{detailApp.companyId?.jobRole || 'N/A'}</dd></div>
              <div><dt className="text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[detailApp.status] || 'bg-gray-100'}`}>{detailApp.status}</span></dd></div>
              <div><dt className="text-gray-500">Applied</dt><dd className="font-medium">{formatDate(detailApp.createdAt)}</dd></div>
              <div><dt className="text-gray-500">Interview Date</dt><dd className="font-medium">{formatDate(detailApp.interviewDate)}</dd></div>
            </dl>
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => handleWithdraw(detailApp._id)}
                disabled={deletingId === detailApp._id}
                className="px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 disabled:opacity-50"
              >
                {deletingId === detailApp._id ? 'Withdrawing...' : 'Withdraw Application'}
              </button>
              <button onClick={() => setDetailApp(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-gray-800">Application Status</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="All">All Status</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-500 text-sm">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <p className="text-lg mb-1">No applications found</p>
            <p className="text-sm">
              {filter !== 'All'
                ? `No applications with status "${filter}". Try a different filter.`
                : 'Visit the Companies page to browse and apply to eligible jobs.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Applied Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Interview Date
                  </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.map((app) => {
                  const company = app.companyId;
                  return (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {company?.companyName || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {company?.jobRole || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(app.interviewDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setDetailApp(app)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && applications.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 text-sm text-gray-500">
            Showing {applications.length} application{applications.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
}
