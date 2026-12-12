export interface WaterConsumerCreateRequest {
  // Required fields
  consumerNumber: string;
  fullName: string;
  address: string;

  // Nullable fields
  citizenId: number | null;
  mobileNumber: string | null;
  email: string | null;
  wardId: number | null;
  accountStatus: string | null;
  isActive: boolean | null;
}