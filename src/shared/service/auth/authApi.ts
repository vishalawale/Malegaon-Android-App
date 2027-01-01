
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

export type MobileOtpRequest = {
  mobileNumber: string;
};

export type VerifyMobileOtpRequest = {
  mobileNumber: string;
  otp: string;
};

export type MobileOtpResponse = {
  message: string;
  developmentOtp?: string | null;
};

export const authApi = {
  // EXISTING EMAIL LOGIN
  login: async (
    credentials: LoginRequest,
  ): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      '/api/Auth/login',
      credentials,
    );

    return response.data;
  },

  // SEND SURVEYOR OTP
  sendSurveyorOtp: async (
    mobileNumber: string,
  ): Promise<MobileOtpResponse> => {
    const request: MobileOtpRequest = {
      mobileNumber,
    };

    const response = await apiClient.post<MobileOtpResponse>(
      '/api/Auth/surveyor/send-otp',
      request,
    );

    return response.data;
  },

  // RESEND SURVEYOR OTP
  resendSurveyorOtp: async (
    mobileNumber: string,
  ): Promise<MobileOtpResponse> => {
    const request: MobileOtpRequest = {
      mobileNumber,
    };

    const response = await apiClient.post<MobileOtpResponse>(
      '/api/Auth/surveyor/resend-otp',
      request,
    );

    return response.data;
  },

  // VERIFY SURVEYOR OTP
  verifySurveyorOtp: async (
    mobileNumber: string,
    otp: string,
  ): Promise<LoginResponse> => {
    const request: VerifyMobileOtpRequest = {
      mobileNumber,
      otp,
    };

    const response = await apiClient.post<LoginResponse>(
      '/api/Auth/surveyor/verify-otp',
      request,
    );

    return response.data;
  },
};
