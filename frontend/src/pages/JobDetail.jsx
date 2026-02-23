import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { companiesApi, applicationsApi } from '../services/api.js';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!id) return;
    companiesApi
      .getJobById(id)
      .then((res) => setJob(res.data?.data?.job))
      .catch((err) => setError(err.response?.data?.message || 'Job not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || user?.role !== 'student') return;
    applicationsApi
      .getApplications()
      .then((res) => {
        const apps = res.data?.data?.applications ?? [];
        const hasApplied = apps.some((a) => (a.companyId?._id || a.companyId) === id);
        setApplied(hasApplied);
      })
      .catch(() => {});
  }, [id, user?.role]);

  const handleApply = () => {
    if (job?.applicationType === 'external' && job?.applicationLink) {
      window.open(job.applicationLink, '_blank');
      return;
    }
    setApplying(true);
    applicationsApi
      .applyToJob(id)
      .then(() => setApplied(true))
      .catch(() => {})
      .finally(() => setApplying(false));
  };

  if (loading) return <div className="max-w-2xl mx-auto p-6">Loading...</div>;
  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <p className="text-red-600">{error || 'Job not found.'}</p>
        <button onClick={() => navigate('/companies')} className="mt-4 text-blue-600 hover:underline">← Back to Companies</button>
      </div>
    );
  }

  const isExternal = job.applicationType === 'external' && job.applicationLink;
  const canApply = user?.role === 'student' && job.status === 'Active' && !applied;

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate('/companies')} className="mb-4 text-blue-600 hover:underline">← Back to Companies</button>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-xl font-bold text-gray-800">{job.companyName} - {job.jobRole}</h1>
          <span className={`px-2 py-1 text-sm font-semibold rounded-full ${job.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{job.status}</span>
        </div>
        <p className="text-gray-600 mb-4">Min CGPA: {job.minCGPA} · Openings: {job.openings}</p>
        {job.requiredSkills?.length > 0 && <p className="text-gray-600 mb-4">Skills: {job.requiredSkills.join(', ')}</p>}
        {job.applicantCount != null && <p className="text-sm text-gray-500 mb-4">{job.applicantCount} applicants</p>}
        {user?.role === 'student' && canApply && (
          <button onClick={handleApply} disabled={applying} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70">
            {applying ? 'Applying...' : isExternal ? 'Apply Now' : 'Apply'}
          </button>
        )}
        {applied && <span className="text-green-600 font-medium">Applied</span>}
      </div>
    </div>
  );
}
