import { useState, useEffect } from 'react';
import { adminApi } from '../services/api.js';
import DashboardCard from '../components/DashboardCard.jsx';
import styles from './Dashboard.module.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCompanies: 0,
    activeOpenings: 0,
    totalApplications: 0,
    placementRate: 0,
    placedStudents: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getStats()
      .then((res) => {
        if (!cancelled && res.data?.data) {
          setStats({
            totalStudents: res.data.data.totalStudents ?? 0,
            totalCompanies: res.data.data.totalCompanies ?? 0,
            activeOpenings: res.data.data.activeOpenings ?? 0,
            totalApplications: res.data.data.totalApplications ?? 0,
            placementRate: res.data.data.placementRate ?? 0,
            placedStudents: res.data.data.placedStudents ?? 0,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load stats.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Admin Dashboard</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Admin Dashboard</h1>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Admin Dashboard</h1>

      <div className={styles.grid}>
        <DashboardCard
          title="Total Students"
          value={stats.totalStudents.toLocaleString()}
          subtitle="Registered students"
          icon="👥"
        />
        <DashboardCard
          title="Total Companies"
          value={stats.totalCompanies.toLocaleString()}
          subtitle="Job postings"
          icon="🏢"
        />
        <DashboardCard
          title="Active Openings"
          value={stats.activeOpenings.toLocaleString()}
          subtitle="Currently hiring"
          icon="📋"
        />
        <DashboardCard
          title="Total Applications"
          value={stats.totalApplications.toLocaleString()}
          subtitle="Across all jobs"
          icon="📄"
        />
        <DashboardCard
          title="Placement Rate"
          value={`${stats.placementRate}%`}
          subtitle={`${stats.placedStudents} placed`}
          icon="📈"
        />
      </div>
    </div>
  );
}
