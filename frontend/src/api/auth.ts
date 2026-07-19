import { apiClient } from './client';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
  aiProvider: 'OPENAI' | 'GEMINI' | 'CLAUDE' | 'OLLAMA';
  hasCustomApiKey: boolean;
  avatarUrl: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data: User & { token?: string };
}

export const authApi = {
  login: (data: { usernameOrEmail: string; password: string }) =>
    apiClient.post<any, AuthResponse>('/auth/login', data),

  register: (data: { username: string; email: string; password: string; fullName?: string }) =>
    apiClient.post<any, AuthResponse>('/auth/register', data),

  getProfile: () => apiClient.get<any, AuthResponse>('/auth/me'),

  updateSettings: (data: { fullName?: string; aiProvider?: string; aiApiKey?: string; avatarUrl?: string }) =>
    apiClient.put<any, AuthResponse>('/auth/settings', data),

  getSystemKeys: () => apiClient.get<any, { success: boolean; data: any }>('/admin/system-keys'),

  updateSystemKeys: (data: any) => apiClient.put<any, { success: boolean; data: any }>('/admin/system-keys', data),
};
