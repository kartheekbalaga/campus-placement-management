import axios from './axios.js';

export const authApi = {
  register: (data) => axios.post('/api/auth/register', data),
  login: (data) => axios.post('/api/auth/login', data),
  getMe: () => axios.get('/api/auth/me'),
};

export const userApi = {
  updateProfile: (data) => axios.put('/api/users/update-profile', data),
  changePassword: (data) => axios.put('/api/users/change-password', data),
  updateEmail: (data) => axios.put('/api/users/update-email', data),
};

export const notificationsApi = {
  getNotifications: () => axios.get('/api/notifications'),
  markAsRead: (id) => axios.patch(`/api/notifications/${id}/read`),
  markAllAsRead: () => axios.patch('/api/notifications/read-all'),
};

export const adminApi = {
  getStats: () => axios.get('/api/admin/stats'),
  getStudents: () => axios.get('/api/admin/students'),
  getStudentById: (id) => axios.get(`/api/admin/students/${id}`),
  deleteStudent: (id) => axios.delete(`/api/admin/students/${id}`),
};

export const companiesApi = {
  getJobs: (params) => axios.get('/api/companies', { params }),
  getJobById: (id) => axios.get(`/api/companies/${id}`),
  postJob: (data) => axios.post('/api/companies', data),
  createJob: (data) => axios.post('/api/company/create', data),
  updateJob: (id, data) => axios.patch(`/api/companies/${id}`, data),
  deleteJob: (id) => axios.delete(`/api/companies/${id}`),
  getJobApplications: (id) => axios.get(`/api/companies/${id}/applications`),
};

export const applicationsApi = {
  getApplications: (params) => axios.get('/api/applications', { params }),
  getApplicationById: (id) => axios.get(`/api/applications/${id}`),
  applyToJob: (companyId) => axios.post('/api/applications', { companyId }),
  updateApplicationStatus: (id, data) => axios.patch(`/api/applications/${id}`, data),
  deleteApplication: (id) => axios.delete(`/api/applications/${id}`),
};

export const resumeApi = {
  getResumes: () => axios.get('/api/resume'),
  uploadResume: (formData) => axios.post('/api/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  downloadResume: (id) => axios.get(`/api/resume/${id}/download`, { responseType: 'blob' }),
  deleteResume: (id) => axios.delete(`/api/resume/${id}`),
};
