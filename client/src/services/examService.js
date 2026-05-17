import api from './api';

const examService = {
  getAll: () => api.get('/api/exams'),
  getById: (id) => api.get(`/api/exams/${id}`),
  create: (data) => api.post('/api/exams', data),
  update: (id, data) => api.put(`/api/exams/${id}`, data),
  delete: (id) => api.delete(`/api/exams/${id}`),
  attempt: (id) => api.get(`/api/exams/${id}/attempt`),
  bulkUpload: (id, formData) => api.post(`/api/exams/${id}/bulk-upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export default examService;
