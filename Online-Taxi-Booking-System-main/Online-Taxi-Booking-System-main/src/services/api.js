import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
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
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe:    ()     => api.get('/auth/me')
};

export const rideAPI = {
  estimate:    (data) => api.post('/rides/estimate', data),
  book:        (data) => api.post('/rides/book', data),
  getHistory:  ()     => api.get('/rides/history'),
  getById:     (id)   => api.get(`/rides/${id}`),
  cancel:      (id, reason) => api.put(`/rides/${id}/cancel`, { reason }),
  rate:        (id, data)   => api.post(`/rides/${id}/rate`, data)
};

export const driverAPI = {
  getDashboard:    ()     => api.get('/driver/dashboard'),
  updateStatus:    (data) => api.put('/driver/status', data),
  getRequests:     ()     => api.get('/driver/requests'),
  getTripHistory:  ()     => api.get('/driver/trips'),
  acceptRide:      (id)   => api.put(`/driver/rides/${id}/accept`),
  rejectRide:      (id)   => api.put(`/driver/rides/${id}/reject`),
  startRide:       (id)   => api.put(`/driver/rides/${id}/start`),
  completeRide:    (id)   => api.put(`/driver/rides/${id}/complete`)
};

export const adminAPI = {
  getStats:     ()     => api.get('/admin/stats'),
  getUsers:     ()     => api.get('/admin/users'),
  getDrivers:   ()     => api.get('/admin/drivers'),
  getAllRides:   ()     => api.get('/admin/rides'),
  blockUser:    (id)   => api.put(`/admin/users/${id}/block`),
  unblockUser:  (id)   => api.put(`/admin/users/${id}/unblock`),
  getPricing:   ()     => api.get('/admin/pricing'),
  updatePricing:(data) => api.put('/admin/pricing', data),
  getReports:   (range)=> api.get(`/admin/reports?range=${range}`)
};

export const userAPI = {
  getProfile:     ()     => api.get('/user/profile'),
  updateProfile:  (data) => api.put('/user/profile', data),
  changePassword: (data) => api.put('/user/password', data),
  getStats:       ()     => api.get('/user/stats')
};

export default api;
