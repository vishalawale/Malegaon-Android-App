
export interface ProfilePhotoFile {
  uri: string;
  name: string;
  type: string;
}

/* =========================================
   ADDRESS TYPE RESPONSE
========================================= */

export interface AddressTypeOption {
  addressTypeId: number;
  typeName: string;
  isActive: boolean;
  isDeleted: boolean;

  createdAt?: string;
  createdBy?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
  deletedAt?: string | null;
}

/* =========================================
   ADD CITIZEN FORM
========================================= */

export interface AddCitizenForm {
  NameMr: string;
  Name: string;
  Mobile: string;
  Email: string;

  WardId: number | null;
  PreferredLanguage: string;

  AddressLine1: string;
  AddressLine2: string;
  AddressType: number | null;
  Pincode: string;

  IsDefault: boolean;
  AddressStatus: boolean;
  CitizenStatus: boolean;

  ProfilePhoto: ProfilePhotoFile | null;
}

/* =========================================
   ADDRESS CREATE REQUEST
   POST: /api/Address
========================================= */

export interface AddressCreateRequest {
  UserId?: string | null;

  AddressLine1: string;
  AddressLine2?: string | null;
  AddressType?: number | null;

  IsDefault: boolean;
  CityId: number;
  Pincode?: string | null;
  IsActive: boolean;
}

/* =========================================
   ADDRESS UPDATE REQUEST
   PUT: /api/Address/{id}
========================================= */

export interface AddressUpdateRequest {
  UserId?: string | null;

  AddressLine1: string;
  AddressLine2?: string | null;
  AddressType?: number | null;

  IsDefault?: boolean;
  CityId?: number | null;
  Pincode?: string | null;
  IsActive?: boolean;
}

/* =========================================
   ADDRESS RESPONSE
========================================= */

export interface AddressResponse {
  addressId: number;

  userId?: string | null;

  addressLine1: string;
  addressLine2?: string | null;
  addressType?: number | null;

  isDefault: boolean;
  cityId?: number | null;
  pincode?: string | null;

  isActive: boolean;
  isDeleted?: boolean;

  createdAt?: string;
  createdBy?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

/* =========================================
   ADD CITIZEN API REQUEST
   POST: /api/Citizens
========================================= */

export interface AddCitizenRequest {
  UserId?: string;

  CityId: number;

  NameMr: string;
  Name: string;
  Mobile: string;

  Email?: string;

  AddressId: number;
  WardId?: number | null;

  PreferredLanguage: string;

  ProfilePhoto?: ProfilePhotoFile | null;
}

/* =========================================
   CITIZEN UPDATE REQUEST
   PUT: /api/Citizens/{id}
========================================= */

export interface CitizenUpdateRequest {
  CitizenId: number;

  UserId?: string;
  CityId: number;

  NameMr: string;
  Name: string;
  Mobile: string;

  Email?: string | null;

  AddressId?: number | null;
  WardId?: number | null;

  PreferredLanguage: string;

  ProfilePhoto?: ProfilePhotoFile | null;

  IsActive?: boolean;
}

/* =========================================
   CITIZEN RESPONSE
========================================= */

export interface Citizen {
  citizenId: number;

  userId: string;
  cityId: number;

  nameMr: string;
  name: string;
  mobile: string;

  email?: string | null;

  addressId?: number | null;
  wardId?: number | null;

  cityName?: string | null;
  wardName?: string | null;

  profilePhoto?: string | null;

  preferredLanguage: string;

  isActive: boolean;
  isDeleted: boolean;

  createdAt?: string;
  createdBy?: string | null;
  updatedAt?: string;
  updatedBy?: string | null;
}

/* =========================================
   WARD RESPONSE
========================================= */

export interface WardResponse {
  wardId: number;
  cityId: number;

  code: string;
  name: string;

  description?: string | null;

  isActive: boolean;
  isDeleted: boolean;

  createdAt?: string;
  createdBy?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

/* =========================================
   COMMON API RESPONSE
========================================= */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}
