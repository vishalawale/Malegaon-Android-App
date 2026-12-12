
import axios from 'axios';
import * as Keychain from 'react-native-keychain';

// Local Android Emulator API
export const BASE_URL = 'http://10.0.2.2:5123';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Attach token only when available
apiClient.interceptors.request.use(
  async config => {
    try {
      if (!config.headers.Authorization) {
        const credentials =
          await Keychain.getGenericPassword({
            service: 'citizen-services-auth',
          });

        if (credentials) {
          config.headers.Authorization =
            `Bearer ${credentials.password}`;
        }
      }

      console.log('API REQUEST:', config.method, config.url);

      return config;
    } catch (error) {
      console.log('TOKEN READ ERROR');
      return Promise.reject(error);
    }
  },
  error => Promise.reject(error),
);

// API Response Handling
apiClient.interceptors.response.use(
  response => {
    console.log('API SUCCESS:', response.status, response.config.url);
    return response;
  },
  error => {
    console.log('API ERROR MESSAGE:', error.message);
    console.log('API ERROR DATA:', error.response?.data);
    console.log('API STATUS:', error.response?.status);
    console.log('API URL:', error.config?.url);

    return Promise.reject(error);
  },
);
