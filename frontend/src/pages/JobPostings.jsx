import { useState, useEffect } from 'react';
import { companiesApi } from '../services/api.js';
import JobForm from '../components/JobForm.jsx';

export default function JobPostings() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [closingId, setClosingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchJobs = () => {
    setError('');
    companiesApi
      .getJobs({ my: 'true' })
      .then((res) => setJobs(res.data?.data?.jobs ?? []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load jobs.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Counts now come from API (applicantCount, appliedCount, shortlistedCount, selectedCount per job)

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleCreate = (data) => {
    setSubmitting(true);
    companiesApi
      .createJob(data)
      .then(() => {
        showMsg('success', 'Job posted successfully.');
        setShowForm(false);
        fetchJobs();
      })
      .catch((err) => showMsg('error', err.response?.data?.message || 'Failed to post job.'))
      .finally(() => setSubmitting(false));
  };

  const handleUpdate = (data) => {
    if (!editingJob) return;
    setSubmitting(true);
    companiesApi
      .updateJob(editingJob._id, data)
      .then(() => {
        showMsg('success', 'Job updated successfully.');
        setEditingJob(null);
        fetchJobs();
      })
      .catch((err) => showMsg('error', err.response?.data?.message || 'Failed to update job.'))
      .finally(() => setSubmitting(false));
  };

  const handleDeleteJob = (job) => {
    if (!window.confirm(`Delete "${job.companyName} - ${job.jobRole}"? This will remove the job and all its applications.`)) return;
    setDeletingId(job._id);
    companiesApi
      .deleteJob(job._id)
      .then(() => {
        showMsg('success', 'Job deleted successfully.');
        fetchJobs();
        setEditingJob(null);
      })
      .catch((err) => showMsg('error', err.response?.data?.message || 'Failed to delete job.'))
      .finally(() => setDeletingId(null));
  };

  const handleCloseJob = (job) => {
    if (job.status === 'Closed') return;
    setClosingId(job._id);
    companiesApi
      .updateJob(job._id, { status: 'Closed' })
      .then(() => {
        showMsg('success', 'Job closed successfully.');
        fetchJobs();
      })
      .catch((err) => showMsg('error', err.response?.data?.message || 'Failed to close job.'))
      .finally(() => setClosingId(null));
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setShowForm(false);
  };

  const openCreate = () => {
    setEditingJob(null);
    setShowForm(true);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Job Postings</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Job Postings</h1>
        <p className="text-gray-600 mt-1">Manage your job postings</p>
      </div>

      {message.text && (
        <div
          className={`mb-4 p-3 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      {showForm && !editingJob && (
        <div className="mb-6">
          <JobForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            submitting={submitting}
          />
        </div>
      )}

      {editingJob && (
        <div className="mb-6">
          <JobForm
            job={editingJob}
            onSubmit={handleUpdate}
            onCancel={() => setEditingJob(null)}
            submitting={submitting}
          />
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Your Jobs</h2>
            {!showForm && !editingJob && (
              <button
                onClick={openCreate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Post New Job
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company / Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Openings
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min CGPA
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applied
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Shortlisted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Selected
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
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                    No jobs yet. Click &quot;Post New Job&quot; to create one.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => {
                  const applied = job.appliedCount ?? 0;
                  const shortlisted = job.shortlistedCount ?? 0;
                  const selected = job.selectedCount ?? 0;
                  const isClosing = closingId === job._id;
                  return (
                    <tr key={job._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{job.companyName}</div>
                        <div className="text-sm text-gray-500">{job.jobRole}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {job.openings}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {job.minCGPA}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {applied}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {shortlisted}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {selected}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            job.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => openEdit(job)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Edit
                        </button>
                        {job.status === 'Active' && (
                          <button
                            onClick={() => handleCloseJob(job)}
                            disabled={isClosing}
                            className="text-amber-600 hover:text-amber-900 disabled:opacity-50"
                          >
                            {isClosing ? 'Closing...' : 'Close'}
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteJob(job)}
                          disabled={deletingId === job._id}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50"
                        >
                          {deletingId === job._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
