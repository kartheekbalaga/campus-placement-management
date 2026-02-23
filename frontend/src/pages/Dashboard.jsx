import { useAuth } from '../context/AuthContext.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import RecruiterDashboard from './RecruiterDashboard.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || 'student';

  if (role === 'admin') return <AdminDashboard />;
  if (role === 'recruiter') return <RecruiterDashboard />;
  return <StudentDashboard />;
}
