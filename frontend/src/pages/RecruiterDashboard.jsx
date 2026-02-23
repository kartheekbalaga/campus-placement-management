import { useState, useEffect } from 'react';
import { companiesApi, applicationsApi } from '../services/api.js';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './Dashboard.module.css';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      companiesApi.getJobs({ my: 'true' }).then((r) => r.data?.data?.jobs ?? []),
      applicationsApi.getApplications().then((r) => r.data?.data?.applications ?? []),
    ])
      .then(([jobList, appList]) => {
        if (!cancelled) {
          setJobs(jobList);
          setApplications(appList);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const activeJobs = jobs.filter((j) => j.status === 'Active').length;
  const totalApplicants = applications.length;
  const shortlisted = applications.filter((a) => ['Shortlisted', 'Interview', 'Selected'].includes(a.status)).length;

  if (loading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Recruiter Dashboard</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Recruiter Dashboard</h1>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Recruiter Dashboard</h1>

      <div className={styles.grid}>
        <DashboardCard
          title="Active Openings"
          value={activeJobs}
          subtitle={`${jobs.length} total roles`}
          icon="📋"
        />
        <DashboardCard
          title="Total Applicants"
          value={totalApplicants}
          subtitle="Across all roles"
          icon="👥"
        />
        <DashboardCard
          title="Shortlisted"
          value={shortlisted}
          subtitle="In pipeline"
          icon="✅"
        />
        <DashboardCard
          title="Job Postings"
          value={jobs.length}
          subtitle="Your posted jobs"
          icon="🏢"
        />
      </div>
    </div>
  );
}
