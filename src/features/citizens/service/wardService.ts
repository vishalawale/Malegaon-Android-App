import {apiClient} from '../../../shared/service/apiClient';

export interface WardResponse {
  wardId: number;
  cityId: number;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  isDeleted: boolean;
}

const getResponseData = (response: any): any => {
  const body = response?.data;

  if (body?.success === false) {
    throw new Error(body?.message || 'Unable to load wards.');
  }

  return body?.data ?? body;
};

export const wardService = {
  // GET: /api/Wards
  getAllWards: async (): Promise<WardResponse[]> => {
    const response = await apiClient.get('/api/Wards');
    const data = getResponseData(response);

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter(
      (ward: WardResponse) =>
        ward.isActive === true && ward.isDeleted !== true,
    );
  },

  // GET: /api/Wards/{id}
  getWardById: async (id: number): Promise<WardResponse> => {
    const response = await apiClient.get(`/api/Wards/${id}`);
    return getResponseData(response);
  },
};