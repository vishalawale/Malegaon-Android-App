
import {apiClient} from '../../../shared/service/apiClient';
import {
  AddressCreateRequest,
  AddressResponse,
  AddressUpdateRequest,
} from '../types/citizenTypes';

const BASE_ENDPOINT = '/api/Address';

const getResponseData = (response: any): any => {
  const body = response?.data;

  if (body?.success === false) {
    throw new Error(body?.message || 'Address request failed.');
  }

  return body?.data ?? body;
};

export const addressService = {
  getAllAddresses: async (): Promise<AddressResponse[]> => {
    const response = await apiClient.get(BASE_ENDPOINT);
    const data = getResponseData(response);
    return Array.isArray(data) ? data : [];
  },

  getAddressById: async (id: number): Promise<AddressResponse> => {
    const response = await apiClient.get(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },

  createAddress: async (
    payload: AddressCreateRequest,
  ): Promise<AddressResponse> => {
    const response = await apiClient.post(BASE_ENDPOINT, payload);
    return getResponseData(response);
  },

  updateAddress: async (
    id: number,
    payload: AddressUpdateRequest,
  ): Promise<AddressResponse> => {
    const response = await apiClient.put(
      `${BASE_ENDPOINT}/${id}`,
      payload,
    );
    return getResponseData(response);
  },

  deleteAddress: async (id: number) => {
    const response = await apiClient.delete(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },
};
