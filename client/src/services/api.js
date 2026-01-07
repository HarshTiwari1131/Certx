import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token to requests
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

// Response interceptor - Handle errors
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
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  verifyEmail: (token) => api.get(`/api/auth/verify-email/${token}`),
  forgotPassword: (data) => api.post('/api/auth/forgot-password', data),
  resetPassword: (token, data) => api.post(`/api/auth/reset-password/${token}`, data),
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (data) => api.put('/api/auth/update-profile', data),
};

// Organization APIs
export const organizationAPI = {
  create: (data) => api.post('/api/organizations', data),
  getAll: () => api.get('/api/organizations'),
  getById: (id) => api.get(`/api/organizations/${id}`),
  getBySlug: (slug) => api.get(`/api/organizations/slug/${slug}`),
  update: (id, data) => api.put(`/api/organizations/${id}`, data),
  uploadLogo: (id, formData) => api.post(`/api/organizations/${id}/logo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/api/organizations/${id}`),
  approve: (id) => api.patch(`/api/organizations/${id}/approve`),
  toggleStatus: (id) => api.patch(`/api/organizations/${id}/toggle-status`),
  getStats: (id) => api.get(`/api/organizations/${id}/stats`),
};

// Certificate APIs
export const certificateAPI = {
  issue: (data) => api.post('/api/certificates/issue', data),
  issueBulk: (formData) => api.post('/api/certificates/issue-bulk', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: (params) => api.get('/api/certificates', { params }),
  getById: (id) => api.get(`/api/certificates/${id}`),
  update: (id, data) => api.put(`/api/certificates/${id}`, data),
  delete: (id) => api.delete(`/api/certificates/${id}`),
  revoke: (id) => api.patch(`/api/certificates/${id}/revoke`),
  reissue: (id) => api.patch(`/api/certificates/${id}/reissue`),
  getByOrganization: (orgId) => api.get(`/api/certificates/organization/${orgId}`),
};

// Verification APIs (Public)
export const verificationAPI = {
  verifyById: (data) => api.post('/api/verify/by-id', data),
  verifyByQR: (data) => api.post('/api/verify/by-qr', data),
  verifyByImage: (data) => api.post('/api/verify/by-image', data),
  getStats: (certificateId) => api.get(`/api/verify/stats/${certificateId}`),
};

// Analytics APIs
export const analyticsAPI = {
  getDashboard: () => api.get('/api/analytics/dashboard'),
  getCertificateStats: (params) => api.get('/api/analytics/certificates', { params }),
  getVerificationTrends: () => api.get('/api/analytics/verifications'),
  getTopVerified: () => api.get('/api/analytics/top-verified'),
  getRecentActivity: () => api.get('/api/analytics/recent-activity'),
};

// Admin APIs
export const adminAPI = {
  getAllUsers: () => api.get('/api/admin/users'),
  getPendingOrgs: () => api.get('/api/admin/pending-orgs'),
  deleteUser: (id) => api.delete(`/api/admin/user/${id}`),
  updateUserRole: (id, data) => api.patch(`/api/admin/user/${id}/role`, data),
};

export default api;
