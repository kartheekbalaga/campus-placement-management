import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { companiesApi, applicationsApi } from '../services/api.js';
import styles from './Companies.module.css';

export default function Companies() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [applyingId, setApplyingId] = useState(null);

  const isStudent = user?.role === 'student';

  useEffect(() => {
    let cancelled = false;
    setError('');
    const params = isStudent ? {} : { my: user?.role === 'recruiter' ? 'true' : undefined };
    companiesApi
      .getJobs(params)
      .then((res) => {
        if (!cancelled) setJobs(res.data?.data?.jobs ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load companies.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [isStudent, user?.role]);

  useEffect(() => {
    if (!isStudent) return;
    let cancelled = false;
    applicationsApi
      .getApplications()
      .then((res) => {
        if (!cancelled) {
          const ids = new Set((res.data?.data?.applications ?? []).map((a) => a.companyId?._id || a.companyId));
          setAppliedJobIds(ids);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [isStudent]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleApply = (job) => {
    if (job.applicationType === 'external' && job.applicationLink) {
      window.open(job.applicationLink, '_blank', 'noopener,noreferrer');
      return;
    }
    const companyId = job._id;
    setApplyingId(companyId);
    setError('');
    applicationsApi.applyToJob(companyId)
      .then(() => {
        setAppliedJobIds((prev) => new Set([...prev, companyId]));
        showMessage('success', 'Application submitted successfully!');
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Failed to apply.';
        if (msg.toLowerCase().includes('already applied')) {
          setAppliedJobIds((prev) => new Set([...prev, companyId]));
        }
        showMessage('error', msg);
      })
      .finally(() => setApplyingId(null));
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Companies & Jobs</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Companies & Jobs</h1>
      {isStudent && (
        <p className={styles.subtitle}>
          Eligible openings based on your CGPA and skills. Update your profile if you don’t see any.
        </p>
      )}

      {message.text && (
        <div className={message.type === 'success' ? styles.msgSuccess : styles.msgError}>
          {message.text}
        </div>
      )}
      {error && <div className={styles.msgError}>{error}</div>}

      {jobs.length === 0 ? (
        <p className={styles.empty}>No jobs found.</p>
      ) : (
        <div className={styles.grid}>
          {jobs.map((job) => {
            const applied = appliedJobIds.has(job._id);
            const applying = applyingId === job._id;
            const isExternal = job.applicationType === 'external' && job.applicationLink;
            const canApplyInternal = isStudent && job.status === 'Active' && !applied && !isExternal;
            const canApplyExternal = isStudent && job.status === 'Active' && isExternal;

            return (
              <div key={job._id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>{job.companyName}</h3>
                  <span className={job.status === 'Active' ? styles.badgeActive : styles.badgeClosed}>
                    {job.status}
                  </span>
                </div>
                <p className={styles.role}>{job.jobRole}</p>
                <p className={styles.meta}>
                  Min CGPA: {job.minCGPA} · Openings: {job.openings}
                  {job.applicantCount != null && <span> · {job.applicantCount} applied</span>}
                </p>
                {job.requiredSkills?.length > 0 && (
                  <p className={styles.skills}>
                    Skills: {job.requiredSkills.join(', ')}
                  </p>
                )}
                {isStudent && (
                  <div className={styles.actions}>
                    {applied ? (
                      <span className={styles.appliedBadge}>Applied</span>
                    ) : job.status !== 'Active' ? (
                      <span className={styles.inactiveText}>Not accepting applications</span>
                    ) : canApplyExternal ? (
                      <button
                        type="button"
                        className={styles.applyBtn}
                        onClick={() => handleApply(job)}
                      >
                        Apply Now
                      </button>
                    ) : canApplyInternal ? (
                      <button
                        type="button"
                        className={styles.applyBtn}
                        onClick={() => handleApply(job)}
                        disabled={applying}
                      >
                        {applying ? 'Applying...' : 'Apply'}
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
