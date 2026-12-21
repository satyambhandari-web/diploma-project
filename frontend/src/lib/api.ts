import axios from 'axios';
import { getMockAIReply, getMockFallback } from './mockData';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gpw_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const method = (err.config?.method || 'get').toLowerCase();

    if (method === 'get') {
      const mock = getMockFallback(url);
      if (mock) {
        return Promise.resolve({ data: mock, status: 200, statusText: 'OK', headers: {}, config: err.config });
      }
    }
    if (method === 'post' && url.includes('/ai/chat')) {
      let message = '';
      try {
        message = JSON.parse(err.config?.data || '{}').message || '';
      } catch {
        message = '';
      }
      return Promise.resolve({
        data: { success: true, data: getMockAIReply(message) },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: err.config,
      });
    }
    return Promise.reject(err);
  }
);

export function formatFileSize(bytes?: number): string {
  if (!bytes) return 'PDF';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
