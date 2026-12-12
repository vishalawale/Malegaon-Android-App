import {apiClient} from '@shared/service/apiClient';

import type {
  PropertyCreateRequest,
} from '../models/propertyTypes';

export const propertyApi = {
  // GET: /api/Property
  getAllProperties: async () => {
    const response = await apiClient.get('/api/Property');
    return response.data;
  },

  // GET: /api/Property/{id}
  getPropertyById: async (id: number) => {
    const response = await apiClient.get(`/api/Property/${id}`);
    return response.data;
  },

  // POST: /api/Property
  createProperty: async (data: PropertyCreateRequest) => {
    const response = await apiClient.post('/api/Property', data);
    return response.data;
  },

  // PUT: /api/Property/{id}
  updateProperty: async (
    id: number,
    data: PropertyCreateRequest,
  ) => {
    const response = await apiClient.put(
      `/api/Property/${id}`,
      data,
    );
    return response.data;
  },

  // DELETE: /api/Property/{id}
  deleteProperty: async (id: number) => {
    const response = await apiClient.delete(
      `/api/Property/${id}`,
    );
    return response.data;
  },
};