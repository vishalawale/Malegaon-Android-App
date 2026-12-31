import {apiClient} from '../../../shared/service/apiClient';
import {
  AddCitizenForm,
  AddCitizenRequest,
  AddressCreateRequest,
  AddressResponse,
  AddressTypeOption,
  Citizen,
  WardResponse,
} from '../types/citizenTypes';

import {addressService} from './addressService';
import {addressTypeService} from './addressTypeService';
import {wardService} from './wardService';

const BASE_ENDPOINT = '/api/Citizens';

// const getResponseData = (response: any): any => {
//   const body = response?.data;

//   if (body?.success === false) {
//     throw new Error(body?.message || 'Request failed.');
//   }

//   return body?.data ?? body;
// };

const getResponseData = (response: any): any => {
  const body = response?.data;

  if (body?.success === false) {
    throw new Error(
      body?.message || 'API request failed.',
    );
  }

  return body?.data ?? body;
};

export const citizenApi = {
  // GET: /api/Citizens
  getAllCitizens: async (): Promise<Citizen[]> => {
    const response = await apiClient.get(BASE_ENDPOINT);
    const data = getResponseData(response);

    return Array.isArray(data) ? data : [];
  },

  // GET: /api/Citizens/paginated
  getPaginatedCitizens: async (params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
  }) => {
    const response = await apiClient.get(
      `${BASE_ENDPOINT}/paginated`,
      {params},
    );

    return getResponseData(response);
  },

  // GET: /api/Citizens/{id}
  getCitizenById: async (id: number): Promise<Citizen> => {
    const response = await apiClient.get(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },

  // POST: /api/Citizens
  // Content-Type: multipart/form-data
  addCitizen: async (data: AddCitizenRequest) => {
    const formData = new FormData();

    if (data.UserId) {
      formData.append('UserId', data.UserId);
    }

    formData.append('CityId', String(data.CityId));
    formData.append('NameMr', data.NameMr);
    formData.append('Name', data.Name);
    formData.append('Mobile', data.Mobile);

    if (data.Email) {
      formData.append('Email', data.Email);
    }

    formData.append('AddressId', String(data.AddressId));

    // Ward is optional.
    if (data.WardId !== null && data.WardId !== undefined) {
      formData.append('WardId', String(data.WardId));
    }

    formData.append(
      'PreferredLanguage',
      data.PreferredLanguage,
    );

    if (data.ProfilePhoto) {
      formData.append(
        'ProfilePhoto',
        {
          uri: data.ProfilePhoto.uri,
          name: data.ProfilePhoto.name || 'profile.jpg',
          type: data.ProfilePhoto.type || 'image/jpeg',
        } as any,
      );
    }

    const response = await apiClient.post(
      BASE_ENDPOINT,
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
        transformRequest: requestData => requestData,
      },
    );

    return getResponseData(response);
  },

  // CREATE ADDRESS + CITIZEN
  createCitizenWithAddress: async (
    form: AddCitizenForm,
    cityId: number,
  ) => {
    // Step 1: Create Address
    const addressPayload: AddressCreateRequest = {
      AddressLine1: form.AddressLine1.trim(),
      AddressLine2: form.AddressLine2.trim() || null,
      AddressType: form.AddressType,
      IsDefault: form.IsDefault,
      CityId: cityId,
      Pincode: form.Pincode.trim() || null,
      IsActive: form.AddressStatus,
    };

    const address: AddressResponse =
      await addressService.createAddress(addressPayload);

    if (!address?.addressId) {
      throw new Error(
        'Address created but AddressId was not received.',
      );
    }

    // Step 2: Create Citizen
    const citizenPayload: AddCitizenRequest = {
      CityId: cityId,
      NameMr: form.NameMr.trim(),
      Name: form.Name.trim(),
      Mobile: form.Mobile.trim(),
      Email: form.Email.trim() || undefined,
      AddressId: address.addressId,
      WardId: form.WardId ?? null,
      PreferredLanguage: form.PreferredLanguage,
      ProfilePhoto: form.ProfilePhoto,
    };

    const citizen = await citizenApi.addCitizen(citizenPayload);

    return {
      address,
      citizen,
    };
  },

  // PUT: /api/Citizens/{id}
  
  
  updateCitizen: async (
    id: number,
    formData: FormData,
  ) => {
    // React Native FormData uses append()
    formData.append('CitizenId', String(id));

    const response = await apiClient.put(
      `${BASE_ENDPOINT}/${id}`,
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
        transformRequest: data => data,
      },
    );

    return getResponseData(response);
  },



  // DELETE: /api/Citizens/{id}
  deleteCitizen: async (id: number) => {
    const response = await apiClient.delete(`${BASE_ENDPOINT}/${id}`);
    return getResponseData(response);
  },

  // GET WARDS
  getWards: async (): Promise<WardResponse[]> => {
    return wardService.getAllWards();
  },

  // GET ADDRESSES
  getAddresses: async (): Promise<AddressResponse[]> => {
    return addressService.getAllAddresses();
  },

  // GET ADDRESS TYPES
  getAddressTypes: async (): Promise<AddressTypeOption[]> => {
    return addressTypeService.getAllAddressTypes();
  },
};