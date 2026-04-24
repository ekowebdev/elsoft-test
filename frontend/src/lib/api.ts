import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const { access_token, company_uuid } = useAuthStore.getState();
  
  if (access_token) {
    config.headers.Authorization = `Bearer ${access_token}`;
  }
  
  if (company_uuid) {
    config.headers['X-Company-UUID'] = company_uuid;
  }
  
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const { refresh_token: stored_refresh_token, setAuth, logout } = useAuthStore.getState();
      
      if (stored_refresh_token) {
        try {
          const response = await axios.post(`${API_URL}/refresh`, {
            refresh_token: stored_refresh_token,
          });
          
          const { access_token, refresh_token } = response.data.data;
          const { user } = useAuthStore.getState();
          
          if (user) {
            setAuth(user, access_token, refresh_token);
          }
          
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          logout();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
