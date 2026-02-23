import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicationsApi } from '../services/api.js';

const STATUS_COLORS = {
  Applied: 'bg-yellow-100 text-yellow-800',
  Shortlisted: 'bg-blue-100 text-blue-800',
  Interview: 'bg-purple-100 text-purple-800',
  Selected: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    applicationsApi.getApplicationById(id)
      .then((res) => setApplication(res.data?.data?.application))
      .catch((err) => setError(err.response?.data?.message || 'Application not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-');

  if (loading) return <div className="max-w-2xl mx-auto p-6">Loading...</div>;
  if (error || !application) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <p className="text-red-600">{error || 'Application not found.'}</p>
        <button onClick={() => navigate('/applications')} className="mt-4 text-blue-600 hover:underline">Back to Applications</button>
      </div>
    );
  }

  const company = application.companyId;

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate('/applications')} className="mb-4 text-blue-600 hover:underline">Back to Applications</button>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-xl font-bold text-gray-800 mb-4">Application Details</h1>
        <dl className="space-y-3">
          <div><dt className="text-sm text-gray-500">Company</dt><dd className="font-medium">{company?.companyName || 'N/A'}</dd></div>
          <div><dt className="text-sm text-gray-500">Role</dt><dd className="font-medium">{company?.jobRole || 'N/A'}</dd></div>
          <div><dt className="text-sm text-gray-500">Status</dt><dd><span className={`px-2 py-1 text-sm font-semibold rounded-full ${STATUS_COLORS[application.status] || 'bg-gray-100'}`}>{application.status}</span></dd></div>
          <div><dt className="text-sm text-gray-500">Applied</dt><dd className="font-medium">{formatDate(application.createdAt)}</dd></div>
          <div><dt className="text-sm text-gray-500">Interview Date</dt><dd className="font-medium">{formatDate(application.interviewDate)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
