import axios from 'axios';
import { queryClient } from '../App';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const apiClient = axios.create({ baseURL: BASE_URL });

// Inject JWT on every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 — clear auth state, query cache, and redirect to login
apiClient.interceptors.response.use(
  (res) => res,
  (err: unknown) => {
    if (
      axios.isAxiosError(err) &&
      err.response?.status === 401 &&
      !window.location.pathname.startsWith('/login')
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Notify AuthContext to clear its state
      window.dispatchEvent(new Event('auth:logout'));
      // Clear cached data so a subsequent login as a different user starts clean
      queryClient.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
