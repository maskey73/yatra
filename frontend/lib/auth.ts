import api from './api';

export type AuthUserRole = 'tourist' | 'guide' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthUserRole;
  avatar?: string;
}

export interface RegisterPayload {
  [key: string]: unknown;
}

interface AuthResponse {
  token?: string;
  user: AuthUser;
}

interface CurrentUserResponse {
  data: AuthUser | null;
}

// Cookie-based auth utilities
export const authUtils = {
  // Check if user is authenticated via server-side validation
  async isAuthenticated(): Promise<boolean> {
    try {
      const response = await api.get('/auth/me');
      return !!response.data.data;
    } catch {
      return false;
    }
  },

  // Get current user from server
  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const response = await api.get<CurrentUserResponse>('/auth/me');
      return response.data.data;
    } catch {
      return null;
    }
  },

  // Login with credentials (server sets httpOnly cookie)
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    if (response.data?.token && typeof window !== 'undefined') {
      window.localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  // Register (server sets httpOnly cookie)
  async register(data: RegisterPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  // Logout (server clears httpOnly cookie)
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('token');
      }
    }
  }
};
