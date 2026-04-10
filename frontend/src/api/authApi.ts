import { apiClient } from './client';
import { AuthUser } from '../types';

interface AuthResponse {
  token: string;
  user: AuthUser;
}

export const register = (data: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> =>
  apiClient.post<AuthResponse>('/auth/register', data).then((r) => r.data);

export const login = (data: {
  email: string;
  password: string;
}): Promise<AuthResponse> =>
  apiClient.post<AuthResponse>('/auth/login', data).then((r) => r.data);
