import api from './api';

const resultService = {
  submit: (data) => api.post('/api/results', data),
  getMyResults: () => api.get('/api/results/my'),
  getExamResults: (examId) => api.get(`/api/results/exam/${examId}`),
  getById: (id) => api.get(`/api/results/${id}`),
  getAnalytics: () => api.get('/api/results/analytics/overview'),
};

export default resultService;
