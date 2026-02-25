/**
 * axios.ts – Configured Axios instance.
 * withCredentials ensures cookies are sent with every request.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response interceptor – normalise error messages; redirect on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.message;
    const serverErrors = error?.response?.data?.errors;

    // Session expired or invalid — wipe cookies by hitting logout, then redirect
    if (status === 401 && typeof window !== 'undefined') {
      // Avoid redirect loops on the auth pages themselves
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/register') && !path.startsWith('/auth')) {
        window.location.href = '/login';
        return Promise.reject(new Error(serverMessage || 'Session expired.'));
      }
    }

    const enriched = new Error(serverMessage || error.message || 'An unexpected error occurred.');
    if (serverErrors) {
      (enriched as Error & { errors: unknown }).errors = serverErrors;
    }
    return Promise.reject(enriched);
  }
);

export default api;
