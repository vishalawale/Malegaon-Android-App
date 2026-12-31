import {apiClient} from '@shared/service/apiClient';

export const propertyTaxCollectionApi = {
  getPropertyCollectionSummary: async (propertyId: number) => {
    const response = await apiClient.get(
      `/api/PropertyTaxCollection/property/${propertyId}/summary`,
    );

    return response.data?.data ?? response.data?.Data ?? response.data;
  },

  getNetCollection: async (propertyId: number): Promise<number> => {
    const data =
      await propertyTaxCollectionApi.getPropertyCollectionSummary(propertyId);

    return Number(
      data?.genuineConfirmedNetAllocations ??
      data?.confirmedNetAllocations ??
      0,
    );
  },

  getOutstanding: async (propertyId: number): Promise<number> => {
    const data =
      await propertyTaxCollectionApi.getPropertyCollectionSummary(propertyId);

    return Number(
      data?.authoritativeOutstanding ??
      data?.currentOutstanding ??
      0,
    );
  },
};