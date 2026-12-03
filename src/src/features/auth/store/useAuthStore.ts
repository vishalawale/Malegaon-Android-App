
import { create } from 'zustand';
import * as Keychain from 'react-native-keychain';

import {
  authApi,
  LoginRequest,
  LoginResponse,
} from '@shared/service/authApi';

const TOKEN_SERVICE = 'citizen-services-auth';

type AuthState = {
  user: LoginResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  errorMessage: string | null;

  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>(
  (set) => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    errorMessage: null,

    login: async credentials => {
      set({
        isLoading: true,
        errorMessage: null,
      });

      try {
        const response = await authApi.login(credentials);

        if (!response.token) {
          throw new Error('Login token not received.');
        }

        await Keychain.setGenericPassword(
          response.email,
          response.token,
          {
            service: TOKEN_SERVICE,
          },
        );

        set({
          user: response,
          isAuthenticated: true,
          isLoading: false,
          errorMessage: null,
        });

        return true;
      } catch (error: any) {
        let message = 'Login failed. Please try again.';

        if (error.response?.status === 401) {
          message = 'Invalid email or password.';
        } else if (error.code === 'ECONNABORTED') {
          message = 'Request timed out. Please try again.';
        } else if (!error.response) {
          message = 'Unable to connect to server.';
        }

        set({
          isLoading: false,
          isAuthenticated: false,
          errorMessage: message,
        });

        return false;
      }
    },

    logout: async () => {
      await Keychain.resetGenericPassword({
        service: TOKEN_SERVICE,
      });

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        errorMessage: null,
      });
    },

    clearError: () => {
      set({
        errorMessage: null,
      });
    },
  }),
);
