
import {create} from 'zustand';
import * as Keychain from 'react-native-keychain';

import {
  authApi,
  LoginRequest,
  LoginResponse,
  MobileOtpResponse,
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

  sendSurveyorOtp: (
    mobileNumber: string,
  ) => Promise<MobileOtpResponse | null>;

  resendSurveyorOtp: (
    mobileNumber: string,
  ) => Promise<MobileOtpResponse | null>;

  verifySurveyorOtp: (
    mobileNumber: string,
    otp: string,
  ) => Promise<boolean>;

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

  // EMAIL / PASSWORD LOGIN - EXISTING FUNCTIONALITY
  login: async credentials => {
    set({
      isLoading: true,
      errorMessage: null,
    });

    try {
      const response = await authApi.login(credentials);

      const token = response.accessToken ?? response.token;

      if (!token) {
        throw new Error('Login token not received.');
      }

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

      const savedSession = await Keychain.setGenericPassword(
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
      } else if (apiError.response?.status === 403) {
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
        // Best-effort Keychain cleanup.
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

  // SEND SURVEYOR OTP
  sendSurveyorOtp: async mobileNumber => {
    set({
      isLoading: true,
      errorMessage: null,
    });

    try {
      const response = await authApi.sendSurveyorOtp(
        mobileNumber,
      );

      set({
        isLoading: false,
      });

      return response;
    } catch (error: unknown) {
      const apiError = error as ApiError;

      set({
        isLoading: false,
        errorMessage:
          apiError.response?.data?.message ||
          apiError.message ||
          'Unable to send OTP.',
      });

      return null;
    }
  },

  // RESEND SURVEYOR OTP
  resendSurveyorOtp: async mobileNumber => {
    set({
      isLoading: true,
      errorMessage: null,
    });

    try {
      const response = await authApi.resendSurveyorOtp(
        mobileNumber,
      );

      set({
        isLoading: false,
      });

      return response;
    } catch (error: unknown) {
      const apiError = error as ApiError;

      set({
        isLoading: false,
        errorMessage:
          apiError.response?.data?.message ||
          apiError.message ||
          'Unable to resend OTP.',
      });

      return null;
    }
  },

  // VERIFY SURVEYOR OTP
  verifySurveyorOtp: async (mobileNumber, otp) => {
    set({
      isLoading: true,
      errorMessage: null,
    });

    try {
      const response = await authApi.verifySurveyorOtp(
        mobileNumber,
        otp,
      );

      const token = response.accessToken ?? response.token;

      if (!token) {
        throw new Error('Authentication token not received.');
      }

      // VERIFY SURVEYOR ROLE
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

      // SAVE AUTHENTICATION TOKEN
      const savedToken = await Keychain.setGenericPassword(
        response.email,
        token,
        {
          service: TOKEN_SERVICE,
        },
      );

      if (!savedToken) {
        throw new Error(
          'Unable to save login token securely.',
        );
      }

      // SAVE SESSION
      const savedSession = await Keychain.setGenericPassword(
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
        throw new Error(
          'Unable to save login session securely.',
        );
      }

      // OTP LOGIN SUCCESS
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

      try {
        await Keychain.resetGenericPassword({
          service: TOKEN_SERVICE,
        });

        await Keychain.resetGenericPassword({
          service: SESSION_SERVICE,
        });
      } catch {
        // Best-effort Keychain cleanup.
      }

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        errorMessage:
          apiError.response?.data?.message ||
          apiError.message ||
          'OTP verification failed.',
      });

      return false;
    }
  },

  // LOGOUT - EXISTING FUNCTIONALITY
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

  // INITIALIZE AUTH - EXISTING BEHAVIOUR PRESERVED
  initializeAuth: async () => {
    try {
      // Clear previous login session whenever app starts.
      await Keychain.resetGenericPassword({
        service: TOKEN_SERVICE,
      });

      await Keychain.resetGenericPassword({
        service: SESSION_SERVICE,
      });

      set({
        user: null,
        isAuthenticated: false,
        isInitializing: false,
        isLoading: false,
        errorMessage: null,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isInitializing: false,
        isLoading: false,
        errorMessage: null,
      });
    }
  },

  // CLEAR ERROR
  clearError: () => {
    set({
      errorMessage: null,
    });
  },
}));

// UNAUTHORIZED HANDLER - EXISTING FUNCTIONALITY PRESERVED
setUnauthorizedHandler(() => {
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitializing: false,
    errorMessage: 'Your session has expired. Please login again.',
  });
});
