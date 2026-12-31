
import {apiClient} from '@shared/service/apiClient';

export const propertyTaxCollectionApi = {
  // Complete Property Tax Collection Summary
  getPropertyCollectionSummary: async (propertyId: number) => {
    const response = await apiClient.get(
      `/api/PropertyTaxCollection/property/${propertyId}/summary`,
    );

    return (
      response.data?.data ??
      response.data?.Data ??
      response.data
    );
  },

  // Net Collection
  getNetCollection: async (propertyId: number): Promise<number> => {
    const summary =
      await propertyTaxCollectionApi.getPropertyCollectionSummary(
        propertyId,
      );

    return Number(
      summary?.genuineConfirmedNetAllocations ??
      summary?.confirmedNetAllocations ??
      0,
    );
  },

  // Outstanding Amount
  getOutstanding: async (propertyId: number): Promise<number> => {
    const summary =
      await propertyTaxCollectionApi.getPropertyCollectionSummary(
        propertyId,
      );

    return Number(
      summary?.authoritativeOutstanding ??
      summary?.currentOutstanding ??
      0,
    );
  },
};
