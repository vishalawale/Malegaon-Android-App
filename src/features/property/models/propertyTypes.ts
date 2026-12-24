
export interface PropertyCreateRequest {
  propertyNumber: string;
  propertyType: string;
  ownerCitizenId: number | null;
  wardId: number;
  propertyAddress: string;
  plotNumber: string | null;
  areaSqFt: number | null;
  constructionType: string | null;
  occupantId: number | null;
  zoneNumber: number;
  remark: string | null;
  lastBillPayment: number | null;
  currentBillPayment: number | null;
  propertyStatus: string;
  isActive: boolean;
  taxAssessmentEffectiveFrom: string | null;
}

export interface PropertyResponse extends PropertyCreateRequest {
  propertyId: number;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
}
