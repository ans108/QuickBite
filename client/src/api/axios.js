import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('quickbite_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function formatPKR(value) {
  const amount = Number(value) || 0;
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export const FALLBACK_FOOD_IMAGE = '/favicon.png?v=3';

export default api;
