import { useState, useEffect, useCallback } from 'react';
import { companiesApi, applicationsApi } from '../services/api.js';

const OUTCOME_OPTIONS = ['Selected', 'Rejected'];

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [updatingId, setUpdatingId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchInterviews = useCallback(() => {
    setLoading(true);
    setError('');

    Promise.all([
      companiesApi.getJobs({ my: 'true' }).then((r) => r.data?.data?.jobs ?? []),
      applicationsApi.getApplications({ status: 'Interview' }).then((r) => r.data?.data?.applications ?? []),
    ])
      .then(([jobList, appList]) => {
        const recruiterJobIds = new Set(jobList.map((j) => j._id));
        const myInterviews = appList.filter(
          (a) => recruiterJobIds.has(a.companyId?._id || a.companyId)
        );
        myInterviews.sort((a, b) => {
          const da = a.interviewDate ? new Date(a.interviewDate) : new Date(0);
          const db = b.interviewDate ? new Date(b.interviewDate) : new Date(0);
          return da - db;
        });
        setInterviews(myInterviews);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load interviews.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Not set';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Not set';
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getInterviewStatus = (dateStr) => {
    if (!dateStr) return { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' };
    const d = new Date(dateStr);
    const now = new Date();
    if (d < now) return { label: 'Completed', color: 'bg-gray-100 text-gray-800' };
    const diff = d - now;
    const hours = diff / (1000 * 60 * 60);
    if (hours < 24) return { label: 'Today', color: 'bg-red-100 text-red-800' };
    if (hours < 72) return { label: 'Upcoming', color: 'bg-orange-100 text-orange-800' };
    return { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' };
  };

  const handleOutcome = async (appId, outcome) => {
    setUpdatingId(appId);
    try {
      await applicationsApi.updateApplicationStatus(appId, { status: outcome });
      setInterviews((prev) => prev.filter((a) => a._id !== appId));
      showMsg('success', `Candidate marked as ${outcome}.`);
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to update.');
    } finally {
      setUpdatingId(null);
    }
  };

  const openReschedule = (app) => {
    setRescheduleTarget(app);
    const existing = app.interviewDate ? new Date(app.interviewDate) : null;
    if (existing && !isNaN(existing.getTime())) {
      const local = new Date(existing.getTime() - existing.getTimezoneOffset() * 60000);
      setNewDate(local.toISOString().slice(0, 16));
    } else {
      setNewDate('');
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleTarget || !newDate) return;
    setUpdatingId(rescheduleTarget._id);
    try {
      const isoDate = new Date(newDate).toISOString();
      await applicationsApi.updateApplicationStatus(rescheduleTarget._id, {
        status: 'Interview',
        interviewDate: isoDate,
      });
      setInterviews((prev) =>
        prev.map((a) =>
          a._id === rescheduleTarget._id ? { ...a, interviewDate: isoDate } : a
        )
      );
      showMsg('success', `Interview rescheduled to ${new Date(newDate).toLocaleString()}.`);
      setRescheduleTarget(null);
      setNewDate('');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to reschedule.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Interviews</h1>
        <div className="flex items-center gap-3 text-gray-500">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          Loading interviews...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Interviews</h1>
        <p className="text-gray-600 mt-1">Manage interview schedules</p>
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

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">Reschedule Interview</h3>
            <p className="text-sm text-gray-500 mb-4">
              {rescheduleTarget.studentId?.name} &mdash;{' '}
              {rescheduleTarget.companyId?.jobRole || 'N/A'}
            </p>

            {rescheduleTarget.interviewDate && (
              <p className="text-sm text-gray-500 mb-3">
                Current: {formatDate(rescheduleTarget.interviewDate)} at{' '}
                {formatTime(rescheduleTarget.interviewDate)}
              </p>
            )}

            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Date & Time
            </label>
            <input
              type="datetime-local"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none mb-4"
            />

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => { setRescheduleTarget(null); setNewDate(''); }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReschedule}
                disabled={!newDate || updatingId === rescheduleTarget._id}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updatingId === rescheduleTarget._id ? 'Saving...' : 'Confirm Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {interviews.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Total Scheduled</p>
            <p className="text-2xl font-bold text-gray-800">{interviews.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Upcoming (within 3 days)</p>
            <p className="text-2xl font-bold text-orange-600">
              {interviews.filter((a) => {
                if (!a.interviewDate) return false;
                const diff = new Date(a.interviewDate) - new Date();
                return diff > 0 && diff < 72 * 60 * 60 * 1000;
              }).length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Date Not Set</p>
            <p className="text-2xl font-bold text-yellow-600">
              {interviews.filter((a) => !a.interviewDate).length}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Interview Schedule</h2>
        </div>

        {interviews.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <p className="text-lg mb-1">No interviews scheduled</p>
            <p className="text-sm">
              Go to Candidates to shortlist applicants and schedule interviews.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Candidate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Outcome
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {interviews.map((app) => {
                  const student = app.studentId;
                  const company = app.companyId;
                  const isUpdating = updatingId === app._id;
                  const interviewStatus = getInterviewStatus(app.interviewDate);

                  return (
                    <tr key={app._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {student?.name || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-500">{student?.email || ''}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{company?.companyName || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{company?.jobRole || ''}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(app.interviewDate)}
                        </div>
                        {app.interviewDate && (
                          <div className="text-xs text-gray-500">
                            {formatTime(app.interviewDate)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${interviewStatus.color}`}
                        >
                          {interviewStatus.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          {OUTCOME_OPTIONS.map((outcome) => (
                            <button
                              key={outcome}
                              onClick={() => handleOutcome(app._id, outcome)}
                              disabled={isUpdating}
                              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors disabled:opacity-50 ${
                                outcome === 'Selected'
                                  ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                                  : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                              }`}
                            >
                              {outcome === 'Selected' ? 'Select' : 'Reject'}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => openReschedule(app)}
                          disabled={isUpdating}
                          className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                        >
                          Reschedule
                        </button>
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
