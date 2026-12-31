
import {apiClient} from '@shared/service/apiClient';

export const propertyCitizenTaxApi = {
  // GET: All Property Citizen Tax
  getAll: async () => {
    const response = await apiClient.get(
      '/api/PropertyCitizenTax',
    );

    return response.data;
  },

  // GET: Property-wise Tax Configuration
  getPropertyTaxConfiguration: async (propertyId: number) => {
    if (!propertyId || propertyId <= 0) {
      throw new Error('Invalid Property ID');
    }

    const response = await apiClient.get(
      `/api/PropertyCitizenTax/property/${propertyId}`,
    );

    return response.data;
  },

  // GET: Write Access
  getWriteAccess: async () => {
    const response = await apiClient.get(
      '/api/PropertyCitizenTax/write-access',
    );

    return response.data;
  },
};
