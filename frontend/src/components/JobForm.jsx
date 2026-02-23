import { useState, useEffect } from 'react';

const initialForm = {
  companyName: '',
  jobRole: '',
  minCGPA: '',
  openings: '',
  requiredSkills: '',
  status: 'Active',
  applicationType: 'internal',
  applicationLink: '',
};

export default function JobForm({ job, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const isEdit = !!job;

  useEffect(() => {
    if (job) {
      setForm({
        companyName: job.companyName || '',
        jobRole: job.jobRole || '',
        minCGPA: job.minCGPA ?? '',
        openings: job.openings ?? '',
        requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : (job.requiredSkills || ''),
        status: job.status || 'Active',
        applicationType: job.applicationType || 'internal',
        applicationLink: job.applicationLink || '',
      });
    } else {
      setForm(initialForm);
    }
    setError('');
  }, [job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const companyName = form.companyName.trim();
    const jobRole = form.jobRole.trim();
    const minCGPA = parseFloat(form.minCGPA);
    const openings = parseInt(form.openings, 10);
    const requiredSkills = form.requiredSkills
      ? form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    if (!companyName || !jobRole) {
      setError('Company name and job role are required.');
      return;
    }
    if (isNaN(minCGPA) || minCGPA < 0 || minCGPA > 10) {
      setError('Minimum CGPA must be between 0 and 10.');
      return;
    }
    if (isNaN(openings) || openings < 1) {
      setError('Openings must be at least 1.');
      return;
    }

    onSubmit({
      companyName,
      jobRole,
      minCGPA,
      openings,
      requiredSkills,
      ...(isEdit ? { status: form.status } : {}),
      applicationType: form.applicationType || 'internal',
      applicationLink: form.applicationType === 'external' ? (form.applicationLink || '').trim() : null,
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden max-w-2xl">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">
          {isEdit ? 'Edit Job' : 'Post New Job'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
          <input
            type="text"
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="e.g. Google, Microsoft"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Job Role *</label>
          <input
            type="text"
            name="jobRole"
            value={form.jobRole}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="e.g. SDE-1, Data Analyst"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Minimum CGPA *</label>
            <input
              type="number"
              name="minCGPA"
              value={form.minCGPA}
              onChange={handleChange}
              min={0}
              max={10}
              step={0.01}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="e.g. 7.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Openings *</label>
            <input
              type="number"
              name="openings"
              value={form.openings}
              onChange={handleChange}
              min={1}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills</label>
          <input
            type="text"
            name="requiredSkills"
            value={form.requiredSkills}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="e.g. JavaScript, React, Node.js (comma-separated)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Application Type</label>
          <select
            name="applicationType"
            value={form.applicationType || 'internal'}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="internal">Internal (Apply via system)</option>
            <option value="external">External (Apply via link)</option>
          </select>
        </div>

        {form.applicationType === 'external' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Application Link</label>
            <input
              type="url"
              name="applicationLink"
              value={form.applicationLink || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="https://company.com/careers/apply"
            />
          </div>
        )}

        {isEdit && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-70 transition-colors"
          >
            {submitting ? 'Saving...' : isEdit ? 'Update Job' : 'Post Job'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
