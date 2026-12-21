
import {apiClient} from '../apiClient';

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  userId: string;
  email: string;
  fullName: string;
  tenantId: number;
  roles: string[];
};

export const authApi = {
  login: async (
    credentials: LoginRequest,
  ): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      '/api/Auth/login',
      credentials,
    );

    return response.data;
  },
};

