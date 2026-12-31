
import {apiClient} from '@shared/service/apiClient';

import type {
  PropertyCreateRequest,
} from '../models/propertyTypes';

export const propertyApi = {
  // GET: All Properties
  getAllProperties: async () => {
    const response = await apiClient.get('/api/Property');
    return response.data;
  },

  // GET: Property By ID
  getPropertyById: async (id: number) => {
    if (!id || id <= 0) {
      throw new Error('Invalid Property ID');
    }

    const response = await apiClient.get(
      `/api/Property/${id}`,
    );

    return response.data;
  },

  // GET: Relationship Options
  getRelationshipOptions: async (forEdit = false) => {
    const response = await apiClient.get(
      '/api/Property/relationship-options',
      {
        params: {forEdit},
      },
    );

    return response.data;
  },

  // GET: Tax Balance
  getPropertyTaxBalance: async (id: number) => {
    const response = await apiClient.get(
      `/api/Property/${id}/tax-balance`,
    );

    return response.data;
  },

  // POST: Create Property
  createProperty: async (data: PropertyCreateRequest) => {
    const response = await apiClient.post(
      '/api/Property',
      data,
    );

    return response.data;
  },

  // PUT: Update Property
  updateProperty: async (id: number, data: any) => {
    const response = await apiClient.put(
      `/api/Property/${id}`,
      data,
    );

    return response.data;
  },

  // DELETE: Property
  deleteProperty: async (id: number) => {
    const response = await apiClient.delete(
      `/api/Property/${id}`,
    );

    return response.data;
  },
  // GET: All Property Ownership History
getAllPropertyOwnershipHistory: async () => {
  const response = await apiClient.get(
    '/api/PropertyOwnershipHistory',
  );

  return response.data;
},
};
