
import {create} from 'zustand';
import * as Keychain from 'react-native-keychain';

import {
  authApi,
  LoginRequest,
  LoginResponse,
} from '@shared/service/auth/authApi';
import {setUnauthorizedHandler} from '@shared/service/apiClient';

const TOKEN_SERVICE = 'citizen-services-auth';
const SESSION_SERVICE = 'citizen-services-session';

type ApiError = {
  message?: string;
  code?: string;
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
};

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
      const response = await authApi.login(credentials);

      const token =
        response.accessToken ?? response.token;

      if (!token) {
        throw new Error('Login token not received.');
      }

      // STEP 3: CHECK ROLE
      const roles = Array.isArray(response.roles)
        ? response.roles
        : [];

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

      const savedSession =
        await Keychain.setGenericPassword(
          response.email,
          JSON.stringify({
            ...response,
            token,
          }),
          {
            service: SESSION_SERVICE,
          },
        );

      if (!savedSession) {
        await Keychain.resetGenericPassword({
          service: TOKEN_SERVICE,
        }).catch(() => undefined);
        throw new Error(
          'Unable to save login session securely.',
        );
      }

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

      return true;

    } catch (error: unknown) {
      const apiError = error as ApiError;

      let message = 'Login failed. Please try again.';

      if (apiError.response?.status === 401) {
        message = 'Invalid email or password.';


      
}else if (apiError.response?.status === 403) {
        message = 'Access denied.';
      } else if (apiError.code === 'ECONNABORTED') {
        message = 'Request timed out. Please try again.';
      } else if (
        apiError.message === 'Network Error' ||
        (!apiError.response && apiError.code !== 'ECONNABORTED')
      ) {
        message = 'Unable to connect to server.';
      } else if (
        apiError.message ===
          'Only Surveyors can login to this application.' ||
        apiError.message === 'Login token not received.' ||
        apiError.message === 'Unable to save login token securely.' ||
        apiError.message ===
          'Unable to save login session securely.'
      ) {
        message = apiError.message;
      }

      try {
        await Keychain.resetGenericPassword({
          service: TOKEN_SERVICE,
        });
        await Keychain.resetGenericPassword({
          service: SESSION_SERVICE,
        });
      } catch {
        // Keychain cleanup is best-effort after a failed login.
      }

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        errorMessage: message,
      });

      return false;
    }
  },

  logout: async () => {
    try {
      await Keychain.resetGenericPassword({
        service: TOKEN_SERVICE,
      });
      await Keychain.resetGenericPassword({
        service: SESSION_SERVICE,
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
      const tokenCredentials =
        await Keychain.getGenericPassword({
          service: TOKEN_SERVICE,
        });
      const sessionCredentials =
        await Keychain.getGenericPassword({
          service: SESSION_SERVICE,
        });

      if (!tokenCredentials) {
        set({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
        return;
      }

      let restoredUser: LoginResponse | null = null;

      if (sessionCredentials) {
        try {
          restoredUser = JSON.parse(
            sessionCredentials.password,
          ) as LoginResponse;
        } catch {
          restoredUser = null;
        }
      }

      if (!restoredUser) {
        restoredUser = {
          token: tokenCredentials.password,
          accessToken: tokenCredentials.password,
          userId: '',
          email: tokenCredentials.username,
          fullName: tokenCredentials.username,
          tenantId: 0,
          roles: ['Surveyor'],
        };
      }

      set({
        user: {
          ...restoredUser,
          token: restoredUser.token ?? tokenCredentials.password,
          accessToken:
            restoredUser.accessToken ?? tokenCredentials.password,
        },
        isAuthenticated: true,
        isInitializing: false,
        isLoading: false,
        errorMessage: null,
      });
    } catch {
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

setUnauthorizedHandler(() => {
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitializing: false,
    errorMessage: 'Your session has expired. Please login again.',
  });
});
