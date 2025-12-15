import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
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

// Handle 401 responses
apiClient.interceptors.response.use(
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

export const authAPI = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
};

export const searchAPI = {
  query: (searchData) => apiClient.post('/search/query', searchData),
  getProperty: (id) => apiClient.get(`/search/property/${id}`),
  getStats: () => apiClient.get('/search/stats'),
};

export const exportAPI = {
  toExcel: (propertyIds) => 
    apiClient.post('/export/excel', { propertyIds }, { responseType: 'blob' }),
  toPDF: (propertyIds) => 
    apiClient.post('/export/pdf', { propertyIds }, { responseType: 'blob' }),
};

export const adminAPI = {
  getUsers: () => apiClient.get('/admin/users'),
  createUser: (userData) => apiClient.post('/admin/users', userData),
  deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
  getApiConfigs: () => apiClient.get('/admin/api-configs'),
  saveApiConfig: (config) => apiClient.post('/admin/api-configs', config),
  getStats: () => apiClient.get('/admin/stats'),
  clearLogs: () => apiClient.delete('/admin/logs'),
};

export default apiClient;

