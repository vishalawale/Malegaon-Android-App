
import {apiClient} from '@shared/service/apiClient';

export const propertyTaxBillApi = {
  // GET: All Property Tax Bills
  getAllPropertyTaxBills: async () => {
    const response = await apiClient.get(
      '/api/PropertyTaxBill',
    );

    return response.data;
  },

  // GET: Property Tax Bill By ID
  getPropertyTaxBillById: async (id: number) => {
    if (!id || id <= 0) {
      throw new Error('Invalid Property Tax Bill ID');
    }

    const response = await apiClient.get(
      `/api/PropertyTaxBill/${id}`,
    );

    return response.data;
  },

  // POST: Create Property Tax Bill
  createPropertyTaxBill: async (data: any) => {
    const response = await apiClient.post(
      '/api/PropertyTaxBill',
      data,
    );

    return response.data;
  },

  // PUT: Update Property Tax Bill
  updatePropertyTaxBill: async (
    id: number,
    data: any,
  ) => {
    if (!id || id <= 0) {
      throw new Error('Invalid Property Tax Bill ID');
    }

    const response = await apiClient.put(
      `/api/PropertyTaxBill/${id}`,
      data,
    );

    return response.data;
  },

  // DELETE: Property Tax Bill
  deletePropertyTaxBill: async (id: number) => {
    if (!id || id <= 0) {
      throw new Error('Invalid Property Tax Bill ID');
    }

    const response = await apiClient.delete(
      `/api/PropertyTaxBill/${id}`,
    );

    return response.data;
  },
};
