import axios from 'axios';
import { useAuthStore } from '../context/store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// Request - attach token
api.interceptors.request.use(cfg => {
  const token = useAuthStore.getState().accessToken;
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Response - handle 401 / refresh
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const { refreshToken, setAuth, logout } = useAuthStore.getState();
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${original.baseURL}/auth/refresh`, JSON.stringify(refreshToken), {
            headers: { 'Content-Type': 'application/json' }
          });
          setAuth(data.user, data.accessToken, data.refreshToken);
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        } catch {
          logout();
        }
      } else {
        logout();
      }
    }
    return Promise.reject(err.response?.data || err);
  }
);

export default api;

// ─── API FUNCTIONS ────────────────────────────────────────────────────────────
export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  googleLogin: (token) => api.post('/auth/google', JSON.stringify(token), { headers: { 'Content-Type': 'application/json' } }),
  logout: () => api.post('/auth/logout'),
};

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  getCategories: () => api.get('/products/categories'),
  create: (d) => api.post('/products', d),
  update: (id, d) => api.put(`/products/${id}`, d),
  delete: (id) => api.delete(`/products/${id}`),
};

export const ordersAPI = {
  create: (d) => api.post('/orders', d),
  getByNumber: (num) => api.get(`/orders/${num}`),
  getAll: (params) => api.get('/orders', { params }),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } }),
  delete: (id) => api.delete(`/orders/${id}`),
  confirmPayment: (id) => api.post('/orders/confirm-payment', JSON.stringify(id), { headers: { 'Content-Type': 'application/json' } }),
};

export const reviewsAPI = {
  add: (productId, d) => api.post(`/reviews/${productId}`, d),
  approve: (id) => api.put(`/reviews/${id}/approve`),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export const uploadAPI = {
  productImage: (file) => { const fd = new FormData(); fd.append('file', file); return api.post('/upload/product-image', fd); },
  categoryImage: (file) => { const fd = new FormData(); fd.append('file', file); return api.post('/upload/category-image', fd); },
};

export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: (page) => api.get('/admin/users', { params: { page } }),
  getCategories: () => api.get('/admin/categories'),
  createCategory: (d) => api.post('/admin/categories', d),
  updateCategory: (id, d) => api.put(`/admin/categories/${id}`, d),
  pendingReviews: () => api.get('/admin/reviews/pending'),
};

export const contactAPI = {
  send: (d) => api.post('/contact', d),
  getAll: (page) => api.get('/contact', { params: { page } }),
};
