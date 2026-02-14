import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
  }) => api.post('/auth/register', userData),
  
  getProfile: () => api.get('/auth/profile'),
  
  updateProfile: (data: {
    firstName?: string;
    lastName?: string;
    phone?: string;
  }) => api.put('/auth/profile', data),
  
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
  }) => api.put('/auth/change-password', data),
  
  addAddress: (address: any) => api.post('/auth/addresses', address),
  
  updateAddress: (addressId: string, address: any) =>
    api.put(`/auth/addresses/${addressId}`, address),
  
  deleteAddress: (addressId: string) =>
    api.delete(`/auth/addresses/${addressId}`),
};

// Products API
export const productsAPI = {
  getProducts: (params?: any) => api.get('/products', { params }),
  
  getProduct: (id: string) => api.get(`/products/${id}`),
  
  getFeaturedProducts: (limit?: number) =>
    api.get('/products/featured', { params: { limit } }),
  
  getRelatedProducts: (id: string, limit?: number) =>
    api.get(`/products/related/${id}`, { params: { limit } }),
  
  searchProducts: (query: string, page?: number, limit?: number) =>
    api.get('/products/search', { params: { q: query, page, limit } }),
  
  getProductCategories: () => api.get('/products/categories'),
};

// Categories API
export const categoriesAPI = {
  getCategories: () => api.get('/categories'),
  
  getCategory: (id: string) => api.get(`/categories/${id}`),
  
  getCategoryTree: () => api.get('/categories/tree'),
};

// Orders API
export const ordersAPI = {
  createOrder: (orderData: any) => api.post('/orders', orderData),
  
  getUserOrders: (params?: any) => api.get('/orders/my-orders', { params }),
  
  getOrder: (id: string) => api.get(`/orders/${id}`),
  
  processPayment: (orderId: string, paymentMethodId: string) =>
    api.post(`/orders/${orderId}/payment`, { paymentMethodId }),
  
  cancelOrder: (id: string, reason?: string) =>
    api.put(`/orders/${id}/cancel`, { reason }),
};

export default api;
