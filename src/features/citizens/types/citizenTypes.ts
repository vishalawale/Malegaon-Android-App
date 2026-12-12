
export interface ProfilePhotoFile {
  uri: string;
  name: string;
  type: string;
}

/* =========================================
   ADDRESS TYPE RESPONSE
   GET: /api/AddressType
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
   Android UI Form Model
========================================= */

export interface AddCitizenForm {
  // Citizen Information

  NameMr: string;
  Name: string;
  Mobile: string;
  Email: string;

  // Ward is optional

  WardId: number | null;

  PreferredLanguage: string;

  // Address Information

  AddressLine1: string;
  AddressLine2: string;

  // Selected Address Type ID

  AddressType: number | null;

  Pincode: string;

  IsDefault: boolean;
  AddressStatus: boolean;

  // Backend currently creates citizen as active.
  // This property is not sent in current Create API.

  CitizenStatus: boolean;

  // Optional Profile Photo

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

  // Store AddressType ID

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

  AddressLine1?: string;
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

  // Required by current backend DTO

  CityId: number;

  NameMr: string;
  Name: string;
  Mobile: string;

  Email?: string;

  AddressId: number;

  // Ward is optional in backend DTO

  WardId?: number | null;

  PreferredLanguage: string;

  ProfilePhoto?: ProfilePhotoFile | null;
}

/* =========================================
   CITIZEN UPDATE REQUEST
========================================= */

export interface CitizenUpdateRequest {
  UserId?: string;

  CityId?: number;

  NameMr?: string;
  Name?: string;
  Mobile?: string;

  Email?: string | null;

  AddressId?: number | null;
  WardId?: number | null;

  PreferredLanguage?: string;

  ProfilePhoto?: ProfilePhotoFile | null;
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

  updatedAt?: string | null;
  updatedBy?: string | null;
}

/* =========================================
   WARD RESPONSE
   GET: /api/Wards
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
