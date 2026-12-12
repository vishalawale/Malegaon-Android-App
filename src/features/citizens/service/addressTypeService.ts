import {apiClient} from '../../../shared/service/apiClient';
import {AddressTypeOption} from '../types/citizenTypes';

const BASE_ENDPOINT = '/api/AddressType';

const getResponseData = (response: any) => {
  const body = response?.data;

  if (body?.success === false) {
    throw new Error(body?.message || 'Unable to load address types.');
  }

  return body?.data ?? body;
};

export const addressTypeService = {
  getAllAddressTypes: async (): Promise<AddressTypeOption[]> => {
    const response = await apiClient.get(BASE_ENDPOINT);
    const data = getResponseData(response);

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter(
      (item: AddressTypeOption) =>
        item.isActive === true && item.isDeleted !== true,
    );
  },
};