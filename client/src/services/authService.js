import api from './api';

const authService = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  verifyEmail: (data) => api.post('/api/auth/verify-email', data),
  getMe: () => api.get('/api/auth/me'),
  getStudents: () => api.get('/api/auth/students'),
  getExaminers: () => api.get('/api/auth/examiners'),
  updateStatus: (id, isVerified) => api.patch(`/api/auth/${id}/status`, { isVerified }),
  deleteUser: (id) => api.delete(`/api/auth/${id}`),
};

export default authService;
