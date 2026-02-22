'use client';
import { createContext, useState, useEffect, ReactNode } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'tourist' | 'guide' | 'admin';
  avatar?: string;
  stats?: {
    placesVisited: number;
    pinsCreated: number;
    upcomingTrips: number;
  };
  totalTrips?: number;
  successRate?: number;
  reviewCount?: number;
  preferences?: any;
  rating?: number;
  available?: boolean;
  // Guide-specific fields
  bio?: string;
  location?: string;
  experience?: string;
  pricePerDay?: number;
  languages?: { code: string; name: string }[];
  specializations?: string[];
  phone?: string;
  country?: string;
  emergencyContact?: { name: string; phone: string };
  verified?: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  country?: string;
  phone?: string;
  emergencyContact?: {
    name: string;
    phone: string;
  };
  preferences?: {
    categories: string[];
    budget: string;
    fitness: string;
    travelStyle: string;
    duration: string;
  };
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<string>;
  resetPassword: (token: string, password: string) => Promise<string>;
  loading: boolean;
  error: string | null;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.data))
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);

      // Redirect based on role
      if (res.data.user.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (res.data.user.role === 'guide') {
        router.push('/guide/dashboard');
      } else {
        router.push('/user/dashboard');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const register = async (data: RegisterData) => {
    setError(null);
    try {
      const res = await api.post('/auth/register', data);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);

      // Redirect based on role (new users are always tourists)
      router.push('/user/dashboard');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/');
  };

  const forgotPassword = async (email: string): Promise<string> => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data.message;
  };

  const resetPassword = async (token: string, password: string): Promise<string> => {
    const res = await api.post(`/auth/reset-password/${token}`, { password });
    return res.data.message;
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, forgotPassword, resetPassword, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}
