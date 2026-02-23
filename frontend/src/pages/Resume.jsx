import { useState, useEffect, useRef, useCallback } from 'react';
import { resumeApi } from '../services/api.js';

export default function Resume() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [docType, setDocType] = useState('Resume');
  const fileInputRef = useRef(null);

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const fetchResumes = useCallback(() => {
    setLoading(true);
    setError('');
    resumeApi
      .getResumes()
      .then((res) => setResumes(res.data?.data?.resumes ?? []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load documents.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('docType', docType);
    try {
      await resumeApi.uploadResume(formData);
      fetchResumes();
      setShowUpload(false);
      setDocType('Resume');
      if (fileInputRef.current) fileInputRef.current.value = '';
      showMsg('success', 'Resume uploaded successfully.');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to upload.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (id, originalName) => {
    try {
      const res = await resumeApi.downloadResume(id);
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'resume.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to download.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    setDeletingId(id);
    try {
      await resumeApi.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
      showMsg('success', 'Document deleted.');
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to delete.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-');

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Resume</h1>
        <p className="text-gray-600 mt-1">Manage your resume and documents</p>
      </div>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">Uploaded Documents</h2>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Upload Resume
          </button>
        </div>

        {showUpload && (
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option>Resume</option>
                  <option>Cover Letter</option>
                  <option>Portfolio</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF or Word, max 5MB)</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
                />
              </div>
              {uploading && <span className="text-sm text-gray-500">Uploading...</span>}
            </div>
          </div>
        )}

        {loading ? (
          <div className="px-6 py-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500 text-sm">Loading...</p>
          </div>
        ) : resumes.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <p>No documents uploaded yet. Click &quot;Upload Resume&quot; to add one.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Document Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Upload Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {resumes.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{r.originalName}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{r.docType || 'Resume'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(r.createdAt)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatSize(r.size)}</td>
                    <td className="px-6 py-4 text-sm font-medium space-x-3">
                      <button onClick={() => handleDownload(r._id, r.originalName)} className="text-blue-600 hover:text-blue-900">Download</button>
                      <button
                        onClick={() => handleDelete(r._id)}
                        disabled={deletingId === r._id}
                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                      >
                        {deletingId === r._id ? 'Deleting...' : 'Delete'}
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
