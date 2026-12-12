import {apiClient} from '../../../shared/service/apiClient';

import {
  AddressCreateRequest,
  AddressResponse,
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
  // GET: /api/Address
  getAllAddresses: async (): Promise<AddressResponse[]> => {
    const response = await apiClient.get(BASE_ENDPOINT);
    const data = getResponseData(response);

    return Array.isArray(data) ? data : [];
  },

  // GET: /api/Address/{id}
  getAddressById: async (id: number): Promise<AddressResponse> => {
    const response = await apiClient.get(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },

  // POST: /api/Address
  createAddress: async (
    payload: AddressCreateRequest,
  ): Promise<AddressResponse> => {
    const response = await apiClient.post(BASE_ENDPOINT, payload);
    return getResponseData(response);
  },

  // PUT: /api/Address/{id}
  updateAddress: async (
    id: number,
    payload: AddressCreateRequest,
  ): Promise<AddressResponse> => {
    const response = await apiClient.put(
      `${BASE_ENDPOINT}/${id}`,
      payload,
    );

    return getResponseData(response);
  },

  // DELETE: /api/Address/{id}
  deleteAddress: async (id: number) => {
    const response = await apiClient.delete(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },
};