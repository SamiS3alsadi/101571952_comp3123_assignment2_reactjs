import axios from 'axios';

// Base URL comes from an environment variable so the same code works locally and in Docker.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

// One shared Axios instance used by every API module.
const client = axios.create({ baseURL: `${API_URL}/api/v1` });

// Request interceptor: attach the JWT to every request.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: a 401 on a protected request means the token is missing, invalid or expired.
// We clear the session and tell the app, which then redirects to /login.
// (A 401 from /user/login just means "wrong password", so that one is skipped.)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/user/');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  }
);

export default client;
