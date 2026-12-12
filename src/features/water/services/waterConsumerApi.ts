import {apiClient} from '../../../shared/service/apiClient';

import type {
  WaterConsumerCreateRequest,
} from '../models/waterConsumerTypes';

export const waterConsumerApi = {
  getAll: async () => {
    const response = await apiClient.get('/api/WaterConsumer');
    return response.data;
  },

  createWaterConsumer: async (
    data: WaterConsumerCreateRequest,
  ) => {
    const response = await apiClient.post(
      '/api/WaterConsumer',
      data,
    );

    return response.data;
  },
};