
export interface PropertyCreateRequest {
  // Required fields
  propertyNumber: string;
  propertyType: string;
  wardId: number;
  propertyAddress: string;
  taxAssessmentEffectiveFrom: string | null;

  // Nullable fields
  ownerCitizenId: number | null;
  plotNumber: string | null;
  areaSqFt: number | null;
  constructionType: string | null;
  occupantId: number | null;
  zoneNumber: number | null;
  remark: string | null;
  lastBillPayment: number | null;
  currentBillPayment: number | null;
  propertyStatus: string | null;
  isActive: boolean | null;
}
