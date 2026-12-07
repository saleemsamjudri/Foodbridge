import axios from 'axios';

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

// Normalize optional VITE_API_URL (supports https://host or https://host/api)
// Falls back to '/api' so local Vite dev proxy continues working seamlessly.
const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const apiOrigin = rawApiUrl.replace(/\/api$/i, '');
const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.toLowerCase().endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

// Resolve uploaded '/uploads/...' paths against the backend origin in production
export const resolveImageUrl = (imagePath, fallback = DEFAULT_FALLBACK_IMAGE) => {
  if (!imagePath) return fallback;
  if (/^(https?:)?\/\//i.test(imagePath) || imagePath.startsWith('data:') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return apiOrigin ? `${apiOrigin}${normalizedPath}` : normalizedPath;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('foodbridge_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to catch 401 token expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid/expired
      localStorage.removeItem('foodbridge_token');
      localStorage.removeItem('foodbridge_user');
      window.dispatchEvent(new Event('auth-expired'));
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout')
};

// Donations API
export const donationsAPI = {
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  create: (formData) => api.post('/donations', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/donations/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/donations/${id}`),
  getMy: () => api.get('/donations/my'),
  getImpactStats: () => api.get('/donations/impact-stats')
};

// Requests API
export const requestsAPI = {
  create: (data) => api.post('/requests', data),
  getMy: () => api.get('/requests/my'),
  getById: (id) => api.get(`/requests/${id}`),
  updateStatus: (id, data) => api.patch(`/requests/${id}/status`, data)
};

// Pickups API
export const pickupsAPI = {
  getById: (id) => api.get(`/pickups/${id}`),
  updateStatus: (id, data) => api.patch(`/pickups/${id}/status`, data)
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all')
};

// Reports API
export const reportsAPI = {
  create: (data) => api.post('/reports', data)
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, data) => api.patch(`/admin/users/${id}/status`, data),
  getOrganizations: (params) => api.get('/admin/organizations', { params }),
  verifyOrganization: (id, data) => api.patch(`/admin/organizations/${id}/verify`, data),
  getReports: () => api.get('/admin/reports'),
  updateReportStatus: (id, data) => api.patch(`/admin/reports/${id}`, data)
};

export default api;
