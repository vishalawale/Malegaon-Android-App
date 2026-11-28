
import axios from 'axios';
import * as Keychain from 'react-native-keychain';

export const BASE_URL = 'https://botmasters.digital';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Automatically attach token to API requests
apiClient.interceptors.request.use(
  async config => {
    const credentials = await Keychain.getGenericPassword({
      service: 'citizen-services-auth',
    });

    if (credentials) {
      config.headers.Authorization =
        `Bearer ${credentials.password}`;
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Handle API errors
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      console.log('Unauthorized: Please login again.');
    }

    return Promise.reject(error);
  },
);
