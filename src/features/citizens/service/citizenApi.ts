// src/features/citizens/service/citizenApi.ts
import { apiClient } from '../../../shared/service/apiClient';
import { AddCitizenRequest,Citizen } from '../types/citizenTypes';

const BASE_ENDPOINT = '/api/Citizens';
const extractList = (res: any): any[] => {
  if (Array.isArray(res)) {
    return res;
  }

  if (!res || typeof res !== 'object') {
    return [];
  }

  const keys = ['data', 'items', 'result', 'results', 'records'];

  for (const key of keys) {
    if (res[key] !== undefined) {
      const result = extractList(res[key]);

      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
};

export const citizenApi = {
 
  addCitizen: async (data: AddCitizenRequest) => {
    const formData = new FormData();

     if (data.UserId) {
      formData.append('UserId', data.UserId);
    }


    
    formData.append('CityId', String(data.CityId));
    formData.append('NameMr', data.NameMr);
    formData.append('Name', data.Name);
    formData.append('Mobile', data.Mobile);
    formData.append('Email', data.Email);
    formData.append('AddressId', String(data.AddressId));
    formData.append('WardId', String(data.WardId));
    formData.append('PreferredLanguage', data.PreferredLanguage);

    if (data.ProfilePhoto) {
      formData.append('ProfilePhoto', {
        uri: data.ProfilePhoto.uri,
        name: data.ProfilePhoto.name || 'profile.jpg',
        type: data.ProfilePhoto.type || 'image/jpeg',
      } as any);
    }

    // const response = await apiClient.post(BASE_ENDPOINT, formData, {
    //   headers: {
    //     'Content-Type': 'multipart/form-data',
    //   },

    //   transformRequest: formDataParam => formDataParam,
    // });
    const response = await apiClient.post(
      BASE_ENDPOINT,
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
        transformRequest: data => data,
      },
    );

    return response.data;

    return response.data;
  },

 
  getAllCitizens: async (): Promise<Citizen[]> => {
    const response = await apiClient.get(BASE_ENDPOINT);
    return response.data;
  },

  
  getPaginatedCitizens: async (params?: { pageNumber?: number; pageSize?: number; search?: string }) => {
    const response = await apiClient.get(`${BASE_ENDPOINT}/paginated`, { params });
    return response.data;
  },

  
  getCitizenById: async (id: number): Promise<Citizen> => {
    const response = await apiClient.get(`${BASE_ENDPOINT}/${id}`);
    return response.data;
  },

  
  updateCitizen: async (id: number, data: Partial<AddCitizenRequest>) => {
    const response = await apiClient.put(`${BASE_ENDPOINT}/${id}`, data);
    return response.data;
  },

  
  deleteCitizen: async (id: number) => {
    const response = await apiClient.delete(`${BASE_ENDPOINT}/${id}`);
    return response.data;
  },

  // getCities: async () => {
  //   try {
  //     const response = await apiClient.get('/api/Cities');
  //     const res = response.data;
  //     return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
  //   } catch (error) {
  //     // जर /api/Cities नसेल तर /api/City तपासणे
  //     const fallbackRes = await apiClient.get('/api/City');
  //     const res = fallbackRes.data;
  //     return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
  //   }
  // },

  getCities: async () => {
  try {
    const response = await apiClient.get('/api/Cities');
    return extractList(response.data);
  } catch {
    const response = await apiClient.get('/api/City');
    return extractList(response.data);
  }
},

//  getWards: async () => {
//     try {
//       const response = await apiClient.get('/api/Wards');
//       const res = response.data;
//       return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
//     } catch {
//       const response = await apiClient.get('/api/Ward');
//       const res = response.data;
//       return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
//     }
//   },

getWards: async () => {
  try {
    const response = await apiClient.get('/api/Wards');
    return extractList(response.data);
  } catch {
    const response = await apiClient.get('/api/Ward');
    return extractList(response.data);
  }
},

  // getAddresses: async () => {
  //   try {
  //     const response = await apiClient.get('/api/Address');
  //     const res = response.data;
  //     return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
  //   } catch {
  //     const response = await apiClient.get('/api/Addresses');
  //     const res = response.data;
  //     return Array.isArray(res) ? res : (res?.data || res?.items || res?.result || []);
  //   }
  // },

  getAddresses: async () => {
  try {
    const response = await apiClient.get('/api/Address');

    console.log('Address API Success:', response.status);

    return extractList(response.data);
  } catch (error: any) {
    console.log('Address API Error:', error.message);
    console.log('Error Code:', error.code);
    console.log('Request URL:', error.config?.baseURL + error.config?.url);
    console.log('Status:', error.response?.status);

    // फक्त 404 असेल तर plural endpoint try कर
    if (error.response?.status === 404) {
      const response = await apiClient.get('/api/Addresses');
      return extractList(response.data);
    }

    throw error;
  }
},

 

};
