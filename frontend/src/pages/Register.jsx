import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './Auth.module.css';

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'student', label: 'Student' },
  { value: 'recruiter', label: 'Company Recruiter' },
];

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    branch: '',
    cgpa: '',
    skills: '',
    companyName: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
      if (form.role === 'student') {
        if (form.branch) payload.branch = form.branch;
        if (form.cgpa !== '') payload.cgpa = parseFloat(form.cgpa) || undefined;
      }
      if (form.role === 'recruiter' && form.companyName) payload.companyName = form.companyName;

      const result = await register(payload);
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError('Registration failed.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.header}>
          <span className={styles.logo}>🎓</span>
          <h1>Register for CampusHire</h1>
          <p className={styles.motto}>Create an account to get started</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}

          <label className={styles.label}>Name</label>
          <input
            type="text"
            name="name"
            className={styles.input}
            value={form.name}
            onChange={handleChange}
            required
          />

          <label className={styles.label}>Email</label>
          <input
            type="email"
            name="email"
            className={styles.input}
            value={form.email}
            onChange={handleChange}
            required
          />

          <label className={styles.label}>Password</label>
          <input
            type="password"
            name="password"
            className={styles.input}
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />

          <label className={styles.label}>Role</label>
          <select
            name="role"
            className={styles.select}
            value={form.role}
            onChange={handleChange}
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>

          {form.role === 'student' && (
            <>
              <label className={styles.label}>Branch (optional)</label>
              <input
                type="text"
                name="branch"
                className={styles.input}
                value={form.branch}
                onChange={handleChange}
                placeholder="e.g. CSE"
              />
              <label className={styles.label}>CGPA (optional)</label>
              <input
                type="number"
                name="cgpa"
                className={styles.input}
                value={form.cgpa}
                onChange={handleChange}
                min={0}
                max={10}
                step={0.01}
                placeholder="e.g. 8.5"
              />
              <label className={styles.label}>Skills (comma-separated)</label>
              <input
                type="text"
                name="skills"
                className={styles.input}
                value={form.skills}
                onChange={handleChange}
                placeholder="e.g. JavaScript, React, Node"
              />
            </>
          )}

          {form.role === 'recruiter' && (
            <>
              <label className={styles.label}>Company Name</label>
              <input
                type="text"
                name="companyName"
                className={styles.input}
                value={form.companyName}
                onChange={handleChange}
                placeholder="Your company name"
              />
            </>
          )}

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className={styles.footer}>
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
