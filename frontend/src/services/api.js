import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token to requests
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add request timestamp for debugging
    config.metadata = { startTime: new Date() };
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Calculate request duration
    const endTime = new Date();
    const duration = endTime - response.config.metadata.startTime;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`API Request: ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`);
    }
    
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          if (window.location.pathname !== '/auth/login') {
            toast.error('Session expired. Please login again.');
            window.location.href = '/auth/login';
          }
          break;
          
        case 403:
          // Forbidden
          toast.error('Access denied. You don\'t have permission to perform this action.');
          break;
          
        case 404:
          // Not found
          toast.error('Resource not found.');
          break;
          
        case 429:
          // Too many requests
          toast.error('Too many requests. Please try again later.');
          break;
          
        case 500:
          // Server error
          toast.error('Server error. Please try again later.');
          break;
          
        default:
          // Other errors
          const message = data?.message || 'An unexpected error occurred';
          toast.error(message);
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      // Other errors
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.put(`/auth/reset-password/${token}`, data),
  updatePassword: (data) => api.put('/auth/update-password', data),
  setupTwoFactor: () => api.post('/auth/setup-2fa'),
  verifyTwoFactor: (data) => api.post('/auth/verify-2fa', data),
  disableTwoFactor: (data) => api.post('/auth/disable-2fa', data),
};

// Student API
export const studentAPI = {
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/student/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/student/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getEligibleJobs: (params) => api.get('/student/eligible-jobs', { params }),
  applyForJob: (jobId, data) => api.post(`/student/apply/${jobId}`, data),
  getApplications: (params) => api.get('/student/applications', { params }),
  withdrawApplication: (applicationId) => api.put(`/student/applications/${applicationId}/withdraw`),
  getDashboard: () => api.get('/student/dashboard'),
  updatePlacementStatus: (data) => api.put('/student/placement-status', data),
};

// Company API
export const companyAPI = {
  getProfile: () => api.get('/company/profile'),
  updateProfile: (data) => api.put('/company/profile', data),
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    return api.post('/company/upload-logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  createJob: (data) => api.post('/company/jobs', data),
  getJobs: (params) => api.get('/company/jobs', { params }),
  getJob: (jobId) => api.get(`/company/jobs/${jobId}`),
  updateJob: (jobId, data) => api.put(`/company/jobs/${jobId}`, data),
  deleteJob: (jobId) => api.delete(`/company/jobs/${jobId}`),
  getJobApplications: (jobId, params) => api.get(`/company/jobs/${jobId}/applications`, { params }),
  updateApplicationStatus: (jobId, applicationId, data) => 
    api.put(`/company/jobs/${jobId}/applications/${applicationId}`, data),
  shortlistCandidates: (jobId, data) => api.post(`/company/jobs/${jobId}/shortlist`, data),
  getDashboard: () => api.get('/company/dashboard'),
  getAnalytics: () => api.get('/company/analytics'),
};

// Job API
export const jobAPI = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJob: (jobId) => api.get(`/jobs/${jobId}`),
  getCategories: () => api.get('/jobs/categories'),
  getStats: () => api.get('/jobs/stats'),
  searchJobs: (data) => api.post('/jobs/search', data),
  getRecommendations: (params) => api.get('/jobs/recommendations', { params }),
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (userId, data) => api.put(`/admin/users/${userId}/status`, data),
  getCompanyVerifications: (params) => api.get('/admin/company-verifications', { params }),
  verifyCompany: (companyId, data) => api.put(`/admin/companies/${companyId}/verify`, data),
  getPlacementAnalytics: (params) => api.get('/admin/analytics/placements', { params }),
  sendBulkNotification: (data) => api.post('/admin/notifications/send', data),
  getSystemStatistics: (params) => api.get('/admin/statistics', { params }),
  exportData: (type, params) => api.get(`/admin/export/${type}`, { params }),
};

// Application API
export const applicationAPI = {
  getApplication: (applicationId) => api.get(`/applications/${applicationId}`),
  updateApplicationStatus: (applicationId, data) => api.put(`/applications/${applicationId}/status`, data),
  scheduleInterview: (applicationId, data) => api.post(`/applications/${applicationId}/schedule-interview`, data),
  submitInterviewFeedback: (applicationId, data) => api.post(`/applications/${applicationId}/interview-feedback`, data),
  getStats: () => api.get('/applications/stats'),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  getStats: () => api.get('/notifications/stats'),
  sendJobAlert: (data) => api.post('/notifications/job-alert', data),
};

// Chat API
export const chatAPI = {
  getChats: (params) => api.get('/chat', { params }),
  getChat: (chatId) => api.get(`/chat/${chatId}`),
  createChat: (data) => api.post('/chat', data),
  getChatMessages: (chatId, params) => api.get(`/chat/${chatId}/messages`, { params }),
  sendMessage: (chatId, data) => api.post(`/chat/${chatId}/messages`, data),
  addParticipant: (chatId, data) => api.post(`/chat/${chatId}/participants`, data),
  leaveChat: (chatId) => api.delete(`/chat/${chatId}/leave`),
  searchChats: (params) => api.get('/chat/search', { params }),
};

// Analytics API
export const analyticsAPI = {
  getPlacementAnalytics: (params) => api.get('/analytics/placements', { params }),
  getRecruitmentAnalytics: (params) => api.get('/analytics/recruitment', { params }),
  getStudentAnalytics: (params) => api.get('/analytics/students', { params }),
  getCompanyAnalytics: (params) => api.get('/analytics/companies', { params }),
  getDashboardAnalytics: () => api.get('/analytics/dashboard'),
};

// File upload helper
export const uploadFile = async (file, endpoint, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};

// Export the main api instance for custom requests
export default api;