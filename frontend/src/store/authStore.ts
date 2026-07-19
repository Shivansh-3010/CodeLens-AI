import { create } from 'zustand';
import { type User, authApi } from '../api/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { usernameOrEmail: string; password: string }) => Promise<void>;
  register: (data: { username: string; email: string; password: string; fullName?: string }) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('codelens_jwt'),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(credentials);
      if (response.success && response.data.token) {
        localStorage.setItem('codelens_jwt', response.data.token);
        set({ user: response.data, token: response.data.token, isLoading: false });
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err: any) {
      set({ error: err.message || 'Invalid credentials', isLoading: false });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(data);
      if (response.success && response.data.token) {
        localStorage.setItem('codelens_jwt', response.data.token);
        set({ user: response.data, token: response.data.token, isLoading: false });
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err: any) {
      set({ error: err.message || 'Registration failed', isLoading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('codelens_jwt');
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('codelens_jwt');
    if (!token) return;
    set({ isLoading: true });
    try {
      const response = await authApi.getProfile();
      if (response.success) {
        set({ user: response.data, isLoading: false });
      } else {
        localStorage.removeItem('codelens_jwt');
        set({ user: null, token: null, isLoading: false });
      }
    } catch (err) {
      localStorage.removeItem('codelens_jwt');
      set({ user: null, token: null, isLoading: false });
    }
  },

  updateUser: (user) => set({ user }),
}));
