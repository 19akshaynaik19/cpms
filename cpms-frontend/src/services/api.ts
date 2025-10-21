import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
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

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async register(userData: any): Promise<ApiResponse> {
    const response = await this.api.post('/auth/register', userData);
    return response.data;
  }

  async getCurrentUser(): Promise<ApiResponse> {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, password: string): Promise<ApiResponse> {
    const response = await this.api.post('/auth/reset-password', { token, password });
    return response.data;
  }

  // Student endpoints
  async getStudentProfile(): Promise<ApiResponse> {
    const response = await this.api.get('/students/profile');
    return response.data;
  }

  async updateStudentProfile(data: any): Promise<ApiResponse> {
    const response = await this.api.put('/students/profile', data);
    return response.data;
  }

  async uploadResume(resumeUrl: string, fileName: string): Promise<ApiResponse> {
    const response = await this.api.post('/students/resume', { resumeUrl, fileName });
    return response.data;
  }

  async getStudentJobs(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/students/jobs', { params });
    return response.data;
  }

  async applyForJob(jobId: string, coverLetter?: string, additionalDocuments?: any[]): Promise<ApiResponse> {
    const response = await this.api.post('/students/apply', { jobId, coverLetter, additionalDocuments });
    return response.data;
  }

  async getStudentApplications(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/students/applications', { params });
    return response.data;
  }

  async getStudentDashboard(): Promise<ApiResponse> {
    const response = await this.api.get('/students/dashboard');
    return response.data;
  }

  // Company endpoints
  async getCompanyProfile(): Promise<ApiResponse> {
    const response = await this.api.get('/companies/profile');
    return response.data;
  }

  async updateCompanyProfile(data: any): Promise<ApiResponse> {
    const response = await this.api.put('/companies/profile', data);
    return response.data;
  }

  async createJob(jobData: any): Promise<ApiResponse> {
    const response = await this.api.post('/companies/jobs', jobData);
    return response.data;
  }

  async getCompanyJobs(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/companies/jobs', { params });
    return response.data;
  }

  async getCompanyApplications(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/companies/applications', { params });
    return response.data;
  }

  // Admin endpoints
  async getAdminDashboard(): Promise<ApiResponse> {
    const response = await this.api.get('/admin/dashboard');
    return response.data;
  }

  async getStudents(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/admin/students', { params });
    return response.data;
  }

  async getCompanies(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/admin/companies', { params });
    return response.data;
  }

  async verifyCompany(companyId: string): Promise<ApiResponse> {
    const response = await this.api.put(`/admin/companies/${companyId}/verify`);
    return response.data;
  }

  // Public endpoints
  async getJobs(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/jobs', { params });
    return response.data;
  }

  async getJobById(jobId: string): Promise<ApiResponse> {
    const response = await this.api.get(`/jobs/${jobId}`);
    return response.data;
  }

  async getDrives(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/drives', { params });
    return response.data;
  }

  // Analytics endpoints
  async getPlacementStats(params?: any): Promise<ApiResponse> {
    const response = await this.api.get('/analytics/placement-stats', { params });
    return response.data;
  }
}

export default new ApiService();
