
import axios from 'axios';
import * as Keychain from 'react-native-keychain';

// Local Android Emulator API
// export const BASE_URL = 'http://10.0.2.2:5123';  
//  export const BASE_URL = 'https://10.0.2.2:7207/';  
 export const BASE_URL = 'https://api-mnp.aarthaniti.in/';
                            
let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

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

      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  error => Promise.reject(error),
);

// API Response Handling
apiClient.interceptors.response.use(
  response => {
    return response;
  },
  async error => {

    // =====================================
    // DEBUG LOG - API ERROR DETAILS
    // =====================================
    console.log('\n========== API ERROR ==========');

    console.log(
      'URL:',
      `${error.config?.baseURL ?? ''}${error.config?.url ?? ''}`,
    );

    console.log(
      'METHOD:',
      error.config?.method?.toUpperCase(),
    );

    console.log(
      'STATUS:',
      error.response?.status,
    );

    console.log(
      'RESPONSE:',
      error.response?.data,
    );

    console.log(
      'ERROR MESSAGE:',
      error.message,
    );

    console.log('================================\n');

    // =====================================
    // EXISTING 401 HANDLING
    // =====================================
    if (error.response?.status === 401) {
      await Keychain.resetGenericPassword({
        service: 'citizen-services-auth',
      }).catch(() => undefined);

      await Keychain.resetGenericPassword({
        service: 'citizen-services-session',
      }).catch(() => undefined);

      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  },
);
