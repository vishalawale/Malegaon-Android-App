
import { apiClient } from '@shared/service/apiClient';

import type {
  PropertyCreateRequest,
} from '../models/propertyTypes';

export const propertyApi = {

  // GET: /api/Property/relationship-options
  getRelationshipOptions: async () => {
    const response = await apiClient.get(
      '/api/Property/relationship-options'
    );
    return response.data;
  },

  // GET: /api/Property/{id}/tax-balance
  getPropertyTaxBalance: async (id: number) => {
    const response = await apiClient.get(
      `/api/Property/${id}/tax-balance`
    );
    return response.data;
  },

  // GET: /api/Property
 getAllProperties: async () => {
  try {
    const response = await apiClient.get('/api/Property');

    console.log('PROPERTY LIST FULL RESPONSE:', JSON.stringify(response.data, null, 2));

    if (response.data?.success === false) {
      console.log('PROPERTY API FAILED:', response.data);
    }

    return response.data;
  } catch (error: any) {
    console.log('PROPERTY API STATUS:', error?.response?.status);
    console.log('PROPERTY API ERROR:', JSON.stringify(error?.response?.data, null, 2));
    console.log('PROPERTY API MESSAGE:', error?.message);

    throw error;
  }
},

  // POST: /api/Property
  createProperty: async (data: PropertyCreateRequest) => {
    const response = await apiClient.post(
      '/api/Property',
      data
    );
    return response.data;
  },

  // GET: /api/Property/{id}
  getPropertyById: async (id: number) => {
    const response = await apiClient.get(
      `/api/Property/${id}`
    );
    return response.data;
  },

  // PUT: /api/Property/{id}
  updateProperty: async (
    id: number,
    data: PropertyCreateRequest
  ) => {
    const response = await apiClient.put(
      `/api/Property/${id}`,
      data
    );
    return response.data;
  },

  // DELETE: /api/Property/{id}
  deleteProperty: async (id: number) => {
    const response = await apiClient.delete(
      `/api/Property/${id}`
    );
    return response.data;
  },
};
