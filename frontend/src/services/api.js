import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  enable2FA: () => api.post('/auth/2fa/enable'),
  verify2FA: (token) => api.post('/auth/2fa/verify', { token }),
};

// Student APIs
export const studentAPI = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data) => api.put('/students/profile', data),
  uploadResume: (formData) => api.post('/students/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  addSkill: (data) => api.post('/students/skills', data),
  addCertification: (data) => api.post('/students/certifications', data),
  addProject: (data) => api.post('/students/projects', data),
  getEligibleJobs: () => api.get('/students/eligible-jobs'),
  getDashboard: () => api.get('/students/dashboard'),
};

// Job APIs
export const jobAPI = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJob: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
  applyForJob: (id) => api.post(`/jobs/${id}/apply`),
  getApplicants: (id) => api.get(`/jobs/${id}/applicants`),
};

// Admin APIs
export const adminAPI = {
  getAllStudents: () => api.get('/admin/students'),
  getAllCompanies: () => api.get('/admin/companies'),
  verifyCompany: (id) => api.put(`/admin/companies/${id}/verify`),
  getAnalytics: (year) => api.get('/admin/analytics', { params: { year } }),
  generateReport: (year, format) => api.get('/admin/reports/placement', {
    params: { year, format }
  }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  broadcast: (data) => api.post('/admin/broadcast', data),
};

export default api;
