import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

export const AUTH_TOKEN_STORAGE_KEY = 'portal_su_doan_token';

/**
 * Set VITE_USE_MOCK_API=false when connecting to the Go backend in BE Phase 1+.
 * Defaults to true during Frontend Phases 1-3.
 */
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
    return Promise.reject(error);
  }
);
