
import {apiClient} from '@shared/service/apiClient';

import type {
  PropertyCreateRequest,
} from '../models/propertyTypes';

export const propertyApi = {
  // GET: Relationship Options
  getRelationshipOptions: async () => {
    try {
      const response = await apiClient.get(
        '/api/Property/relationship-options',
      );

      return response.data;
    } catch (error: any) {
      console.log('RELATIONSHIP OPTIONS ERROR:', error?.response?.data ?? error?.message);
      throw error;
    }
  },

  // GET: Property Tax Balance
  getPropertyTaxBalance: async (id: number) => {
    try {
      const response = await apiClient.get(
        `/api/Property/${id}/tax-balance`,
      );

      return response.data;
    } catch (error: any) {
      console.log('PROPERTY TAX BALANCE ERROR:', error?.response?.data ?? error?.message);
      throw error;
    }
  },

  // GET: All Properties
  getAllProperties: async () => {
    try {
      const response = await apiClient.get('/api/Property');

      console.log(
        'PROPERTY LIST RESPONSE:',
        JSON.stringify(response.data, null, 2),
      );

      return response.data;
    } catch (error: any) {
      console.log('PROPERTY LIST ERROR');
      console.log('Status:', error?.response?.status);
      console.log('Response:', error?.response?.data);
      console.log('Message:', error?.message);

      throw error;
    }
  },

  // POST: Create Property
  createProperty: async (data: PropertyCreateRequest) => {
    try {
      console.log(
        'CREATE PROPERTY REQUEST:',
        JSON.stringify(data, null, 2),
      );

      const response = await apiClient.post(
        '/api/Property',
        data,
      );

      console.log(
        'CREATE PROPERTY RESPONSE:',
        JSON.stringify(response.data, null, 2),
      );

      return response.data;
    } catch (error: any) {
      console.log('CREATE PROPERTY ERROR');
      console.log('Status:', error?.response?.status);
      console.log('Response:', error?.response?.data);
      console.log('Message:', error?.message);

      throw error;
    }
  },

  // GET: Property By ID
  getPropertyById: async (id: number) => {
    try {
      const response = await apiClient.get(
        `/api/Property/${id}`,
      );

      return response.data;
    } catch (error: any) {
      console.log('GET PROPERTY BY ID ERROR:', error?.response?.data ?? error?.message);
      throw error;
    }
  },

  // PUT: Update Property
  updateProperty: async (
    id: number,
    data: PropertyCreateRequest,
  ) => {
    try {
      console.log(
        'UPDATE PROPERTY REQUEST:',
        JSON.stringify(data, null, 2),
      );

      const response = await apiClient.put(
        `/api/Property/${id}`,
        data,
      );

      console.log(
        'UPDATE PROPERTY RESPONSE:',
        response.data,
      );

      return response.data;
    } catch (error: any) {
      console.log('UPDATE PROPERTY ERROR');
      console.log('Status:', error?.response?.status);
      console.log('Response:', error?.response?.data);

      throw error;
    }
  },

  // DELETE: Property
  deleteProperty: async (id: number) => {
    try {
      const response = await apiClient.delete(
        `/api/Property/${id}`,
      );

      return response.data;
    } catch (error: any) {
      console.log('DELETE PROPERTY ERROR:', error?.response?.data ?? error?.message);
      throw error;
    }
  },
};
