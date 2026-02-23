import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { companiesApi, applicationsApi } from '../services/api.js';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './Dashboard.module.css';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      companiesApi.getJobs().then((r) => r.data?.data?.jobs ?? []),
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

  const eligibleCount = jobs.length;
  const appliedCount = applications.length;
  const pendingCount = applications.filter((a) => a.status === 'Applied' || a.status === 'Shortlisted' || a.status === 'Interview').length;

  if (loading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Student Dashboard</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Student Dashboard</h1>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Student Dashboard</h1>
      <p className={styles.welcome}>Welcome, {user?.name}!</p>

      <div className={styles.grid}>
        <DashboardCard
          title="Profile Completion"
          value={user?.cgpa != null && user?.skills?.length ? 'Complete' : 'Update'}
          subtitle="Set CGPA & skills to see eligible companies"
          icon="🎓"
        />
        <DashboardCard
          title="Eligible Companies"
          value={eligibleCount}
          subtitle="Based on your CGPA & skills"
          icon="🏢"
        />
        <DashboardCard
          title="Applications"
          value={appliedCount}
          subtitle={`${pendingCount} pending response`}
          icon="📋"
        />
      </div>
    </div>
  );
}
