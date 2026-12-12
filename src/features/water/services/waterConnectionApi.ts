import {apiClient} from '../../../shared/service/apiClient';
import type {WaterConnectionCreateRequest} from '../models/waterConnectionTypes';

export const waterConnectionApi = {
  // Get all water connections
  getAll: async () => {
    try {
      const response = await apiClient.get('/api/WaterConnection');
      return response.data;
    } catch (error) {
      console.error('Get Water Connections Error:', error);
      throw error;
    }
  },

  // Get water connection by ID
  getById: async (id: number) => {
    try {
      const response = await apiClient.get(`/api/WaterConnection/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get Water Connection By ID Error:', error);
      throw error;
    }
  },

  // Create water connection
  create: async (data: WaterConnectionCreateRequest) => {
    try {
      const response = await apiClient.post('/api/WaterConnection', data);
      return response.data;
    } catch (error) {
      console.error('Create Water Connection Error:', error);
      throw error;
    }
  },

  // Get all water tariffs
  getTariffs: async () => {
    try {
      const response = await apiClient.get('/api/WaterTariff');
      return response.data;
    } catch (error) {
      console.error('Get Water Tariffs Error:', error);
      throw error;
    }
  },
};