import { httpClient } from '../clients';
import { AuthSession, User, UserRole } from '../../types';

export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  me: '/auth/me',
  profile: '/auth/profile',
  password: '/auth/password',
  logout: '/auth/logout',
} as const;

export interface LoginPayload {
  username: string;
  password: string;
}

export interface UpdateProfilePayload {
  full_name: string;
  rank: string;
  position: string;
  unit: string;
  phone: string;
  avatar_url: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface CreateUserPayload {
  username: string;
  password?: string;
  full_name: string;
  rank: string;
  position: string;
  unit: string;
  phone: string;
  role: UserRole;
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

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await httpClient.put<User>(AUTH_ENDPOINTS.profile, payload);
    return data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await httpClient.put(AUTH_ENDPOINTS.password, payload);
  },
};

export const cmsUsersApi = {
  async list(): Promise<User[]> {
    const { data } = await httpClient.get<User[]>('/cms/users');
    return data;
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const { data } = await httpClient.post<User>('/cms/users', payload);
    return data;
  },

  async update(
    id: number,
    patch: Partial<Pick<User, 'full_name' | 'rank' | 'position' | 'unit' | 'phone' | 'role' | 'is_active'>>
  ): Promise<User> {
    const { data } = await httpClient.put<User>(`/cms/users/${id}`, patch);
    return data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/cms/users/${id}`);
  },

  async resetPassword(id: number, newPassword: string): Promise<void> {
    await httpClient.post(`/cms/users/${id}/reset-password`, {
      new_password: newPassword,
    });
  },
};
