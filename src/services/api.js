import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add the JWT token to headers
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

export const AuthService = {
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export const CertificateService = {
  /**
   * POST /cert/issue
   * Issue a new certificate
   */
  issueCertificate: async (formData) => {
    try {
      // Need 'multipart/form-data' for file uploads
      const response = await api.post('/cert/issue', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  /**
   * GET /cert/verify/:id
   * Verify a certificate by its MongoDB ObjectId or hash
   */
  verifyCertificate: async (id) => {
    try {
      const response = await api.get(`/cert/verify/${id}`);
      return response.data;
    } catch (error) {
       throw error.response?.data || error;
    }
  },

  /**
   * POST /cert/verify-file
   * Verify a certificate by file upload
   */
  verifyFile: async (formData) => {
    try {
      const response = await api.post('/cert/verify-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
       throw error.response?.data || error;
    }
  },

  /**
   * GET /cert/student/:id
   * Get all certificates for a student by their ID
   */
  getStudentCertificates: async (studentId) => {
    try {
      const response = await api.get(`/cert/student/${studentId}`);
      return response.data;
    } catch (error) {
       throw error.response?.data || error;
    }
  }
};

export default api;
