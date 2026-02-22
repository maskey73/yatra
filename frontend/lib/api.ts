import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Simple in-memory GET request cache (30s TTL)
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 30_000;

export async function cachedGet<T = any>(url: string, forceRefresh = false) {
  const now = Date.now();
  const cached = cache.get(url);

  if (!forceRefresh && cached && now - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }

  const response = await api.get(url);
  cache.set(url, { data: response.data, timestamp: now });
  return response.data as T;
}

export function invalidateCache(urlPattern?: string) {
  if (!urlPattern) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.includes(urlPattern)) {
      cache.delete(key);
    }
  }
}

export default api;
