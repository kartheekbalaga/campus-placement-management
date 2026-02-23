import { useState, useEffect, useCallback } from 'react';
import { companiesApi, applicationsApi } from '../services/api.js';

const STATUS_COLORS = {
  Applied: 'bg-yellow-100 text-yellow-800',
  Shortlisted: 'bg-blue-100 text-blue-800',
  Interview: 'bg-purple-100 text-purple-800',
  Selected: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

const ALL_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function Candidates() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [updatingId, setUpdatingId] = useState(null);
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchData = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([
      companiesApi.getJobs({ my: 'true' }).then((r) => r.data?.data?.jobs ?? []),
      applicationsApi.getApplications().then((r) => r.data?.data?.applications ?? []),
    ])
      .then(([jobList, appList]) => {
        setJobs(jobList);
        const recruiterJobIds = new Set(jobList.map((j) => j._id));
        const myApps = appList.filter(
          (a) => recruiterJobIds.has(a.companyId?._id || a.companyId)
        );
        setApplications(myApps);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load candidates.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      await applicationsApi.updateApplicationStatus(appId, { status: newStatus });
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
      );
      showMsg('success', `Status updated to ${newStatus}.`);
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const openSchedule = (app) => {
    setScheduleTarget(app);
    const existing = app.interviewDate ? new Date(app.interviewDate) : null;
    if (existing && !isNaN(existing.getTime())) {
      const local = new Date(existing.getTime() - existing.getTimezoneOffset() * 60000);
      setInterviewDate(local.toISOString().slice(0, 16));
    } else {
      setInterviewDate('');
    }
  };

  const handleScheduleSubmit = async () => {
    if (!scheduleTarget || !interviewDate) return;
    setUpdatingId(scheduleTarget._id);
    try {
      await applicationsApi.updateApplicationStatus(scheduleTarget._id, {
        status: 'Interview',
        interviewDate: new Date(interviewDate).toISOString(),
      });
      setApplications((prev) =>
        prev.map((a) =>
          a._id === scheduleTarget._id
            ? { ...a, status: 'Interview', interviewDate: new Date(interviewDate).toISOString() }
            : a
        )
      );
      showMsg('success', `Interview scheduled for ${new Date(interviewDate).toLocaleString()}.`);
      setScheduleTarget(null);
      setInterviewDate('');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to schedule interview.');
    } finally {
      setUpdatingId(null);
    }
  };

  const uniqueRoles = [...new Set(jobs.map((j) => j.jobRole))];

  const filtered = applications.filter((a) => {
    const company = a.companyId;
    if (roleFilter !== 'All' && company?.jobRole !== roleFilter) return false;
    if (statusFilter !== 'All' && a.status !== statusFilter) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Candidates</h1>
        <div className="flex items-center gap-3 text-gray-500">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          Loading candidates...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Candidates</h1>
        <p className="text-gray-600 mt-1">View and manage job applicants</p>
      </div>

      {message.text && (
        <div
          className={`mb-4 p-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200">{error}</div>
      )}

      {/* View Candidate Modal */}
      {viewTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Candidate Details</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-500">Name</dt><dd className="font-medium">{viewTarget.studentId?.name}</dd></div>
              <div><dt className="text-gray-500">Email</dt><dd className="font-medium">{viewTarget.studentId?.email}</dd></div>
              <div><dt className="text-gray-500">Branch</dt><dd className="font-medium">{viewTarget.studentId?.branch || '-'}</dd></div>
              <div><dt className="text-gray-500">CGPA</dt><dd className="font-medium">{viewTarget.studentId?.cgpa ?? '-'}</dd></div>
              <div><dt className="text-gray-500">Skills</dt><dd className="font-medium">{viewTarget.studentId?.skills?.join(', ') || '-'}</dd></div>
              <div><dt className="text-gray-500">Role Applied</dt><dd className="font-medium">{viewTarget.companyId?.jobRole} at {viewTarget.companyId?.companyName}</dd></div>
              <div><dt className="text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[viewTarget.status] || 'bg-gray-100'}`}>{viewTarget.status}</span></dd></div>
              <div><dt className="text-gray-500">Interview Date</dt><dd className="font-medium">{viewTarget.interviewDate ? new Date(viewTarget.interviewDate).toLocaleString() : '-'}</dd></div>
            </dl>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setViewTarget(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {scheduleTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Schedule Interview</h3>
            <p className="text-sm text-gray-500 mb-4">
              {scheduleTarget.studentId?.name} &mdash;{' '}
              {scheduleTarget.companyId?.jobRole || 'N/A'}
            </p>

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Interview Date & Time
            </label>
            <input
              type="datetime-local"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none mb-4"
            />

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => { setScheduleTarget(null); setInterviewDate(''); }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleScheduleSubmit}
                disabled={!interviewDate || updatingId === scheduleTarget._id}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updatingId === scheduleTarget._id ? 'Scheduling...' : 'Confirm Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-gray-800">
              Applicant List
              <span className="ml-2 text-sm font-normal text-gray-500">({filtered.length})</span>
            </h2>
            <div className="flex gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="All">All Roles</option>
                {uniqueRoles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="All">All Status</option>
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <p className="text-lg mb-1">No candidates found</p>
            <p className="text-sm">
              {applications.length === 0
                ? 'No one has applied to your jobs yet.'
                : 'Try adjusting your filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role Applied
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CGPA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map((app) => {
                  const student = app.studentId;
                  const company = app.companyId;
                  const isUpdating = updatingId === app._id;
                  const canSchedule = ['Applied', 'Shortlisted'].includes(app.status);
                  const canChangeStatus = !['Selected', 'Rejected'].includes(app.status);

                  return (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {student?.name || 'N/A'}
                        </div>
                        {student?.skills?.length > 0 && (
                          <div className="text-xs text-gray-400 mt-0.5 max-w-[180px] truncate">
                            {student.skills.join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student?.email || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{company?.companyName || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{company?.jobRole || ''}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student?.cgpa ?? '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {canChangeStatus ? (
                          <select
                            value={app.status}
                            disabled={isUpdating}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className={`text-xs font-semibold rounded-full px-2 py-1 border-0 outline-none cursor-pointer ${
                              STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'
                            } disabled:opacity-50`}
                          >
                            {ALL_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {app.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setViewTarget(app)}
                          className="text-blue-600 hover:text-blue-900 disabled:opacity-50 mr-3"
                        >
                          View
                        </button>
                        {canSchedule && (
                          <button
                            onClick={() => openSchedule(app)}
                            disabled={isUpdating}
                            className="text-green-600 hover:text-green-900 disabled:opacity-50 mr-3"
                          >
                            Schedule
                          </button>
                        )}
                        {app.status === 'Interview' && (
                          <button
                            onClick={() => openSchedule(app)}
                            disabled={isUpdating}
                            className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                          >
                            Reschedule
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
