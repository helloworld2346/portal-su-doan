import { httpClient } from '../clients';
import { AuthSession, User } from '../../types';

export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  me: '/auth/me',
  logout: '/auth/logout',
} as const;

export interface LoginPayload {
  username: string;
  password: string;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const { data } = await httpClient.post<AuthSession>(AUTH_ENDPOINTS.login, payload);
    return data;
  },

  async getMe(): Promise<User> {
    const { data } = await httpClient.get<User>(AUTH_ENDPOINTS.me);
    return data;
  },
};
