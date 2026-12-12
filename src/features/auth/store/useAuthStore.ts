
import {create} from 'zustand';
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
  isInitializing: boolean;
  errorMessage: string | null;

  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  isInitializing: true,
  errorMessage: null,

  login: async credentials => {
    set({
      isLoading: true,
      errorMessage: null,
    });

    try {
      // STEP 1: API LOGIN
      console.log('========== LOGIN START ==========');

      const response = await authApi.login(credentials);

      console.log('STEP 1: LOGIN API SUCCESS');

      // STEP 2: CHECK RESPONSE
      console.log('LOGIN RESPONSE:', response);

      const token =
        response.accessToken ?? response.token;

      if (!token) {
        throw new Error('Login token not received.');
      }

      // STEP 3: CHECK ROLE
      const roles = Array.isArray(response.roles)
        ? response.roles
        : [];

      console.log('STEP 3: USER ROLES:', roles);

      const isSurveyor = roles.some(
        role =>
          typeof role === 'string' &&
          role.trim().toLowerCase() === 'surveyor',
      );

      if (!isSurveyor) {
        throw new Error(
          'Only Surveyors can login to this application.',
        );
      }

      console.log('STEP 3 SUCCESS: SURVEYOR VERIFIED');

      // STEP 4: SAVE TOKEN
      const saved = await Keychain.setGenericPassword(
        response.email,
        token,
        {
          service: TOKEN_SERVICE,
        },
      );

      if (!saved) {
        throw new Error(
          'Unable to save login token securely.',
        );
      }

      console.log('STEP 4 SUCCESS: TOKEN SAVED');

      // STEP 5: LOGIN SUCCESS
      set({
        user: {
          ...response,
          token,
        },
        isAuthenticated: true,
        isLoading: false,
        errorMessage: null,
      });

      console.log('STEP 5 SUCCESS: LOGIN COMPLETED');
      console.log('========== LOGIN SUCCESS ==========');

      return true;

    } catch (error: any) {
      console.log('========== LOGIN FAILED ==========');
      console.log('ERROR:', error.message);
      console.log('ERROR CODE:', error.code);
      console.log('API STATUS:', error.response?.status);
      console.log('API RESPONSE:', error.response?.data);
      console.log('API URL:', error.config?.url);

      let message = 'Login failed. Please try again.';

      if (error.response?.status === 401) {
        message = 'Invalid email or password.';
      } else if (error.response?.status === 403) {
        message = 'Access denied.';
      } else if (error.code === 'ECONNABORTED') {
        message = 'Request timed out. Please try again.';
      } else if (
        error.message === 'Network Error' ||
        (!error.response && error.code !== 'ECONNABORTED')
      ) {
        message = 'Unable to connect to server.';
      } else if (
        error.message ===
          'Only Surveyors can login to this application.' ||
        error.message === 'Login token not received.' ||
        error.message ===
          'Unable to save login token securely.'
      ) {
        message = error.message;
      }

      try {
        await Keychain.resetGenericPassword({
          service: TOKEN_SERVICE,
        });
      } catch {
        console.log('KEYCHAIN RESET FAILED');
      }

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        errorMessage: message,
      });

      console.log('DISPLAY ERROR:', message);

      return false;
    }
  },

  logout: async () => {
    try {
      await Keychain.resetGenericPassword({
        service: TOKEN_SERVICE,
      });
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        errorMessage: null,
      });
    }
  },
  initializeAuth: async () => {
  try {
    await Keychain.resetGenericPassword({
      service: TOKEN_SERVICE,
    });

    set({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });
  } catch (error) {
    console.error('Auth Initialization Error:', error);

    set({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });
  }
},

  clearError: () => {
    set({
      errorMessage: null,
    });
  },
}));
