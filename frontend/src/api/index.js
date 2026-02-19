import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: { 'Content-Type': 'application/json' },
});

export const employeeApi = {
  list: () => api.get('/api/employees'),
  create: (data) => api.post('/api/employees', data),
  remove: (employeeId) => api.delete(`/api/employees/${employeeId}`),
};

export const attendanceApi = {
  list: (date) => api.get('/api/attendance', { params: date ? { date } : {} }),
  byEmployee: (employeeId) => api.get(`/api/attendance/${employeeId}`),
  mark: (data) => api.post('/api/attendance', data),
};

export const dashboardApi = {
  summary: () => api.get('/api/dashboard'),
};

export default api;
