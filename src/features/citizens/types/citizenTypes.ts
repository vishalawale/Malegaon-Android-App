
export interface AddCitizenRequest {
  UserId?: string; 
  
  NameMr: string;
  Name: string;
  Mobile: string;
  Email: string;
  AddressId: number;
  WardId: number;
  ProfilePhoto?: {
    uri: string;
    name: string;
    type: string;
  } | null; 
  PreferredLanguage: string;
}


export interface Citizen {
  id?: number; 
  userId: string;
  nameMr: string;
  name: string;
  mobile: string;
  email: string;
  addressId: number;
  wardId: number;
  profilePhotoUrl?: string;
  preferredLanguage: string;
}
