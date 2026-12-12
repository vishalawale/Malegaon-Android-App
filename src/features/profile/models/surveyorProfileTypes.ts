export interface SurveyorProfile {
  employeeId: number | string;
  employeeCode: string;
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  designation: string;
  status: string;
  wardName?: string;
  departmentId?: number;
  wardId?: number;
  isActive?: boolean;
}

export interface SurveyorProfileUpdateRequest {
  employeeId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  createLoginAccount: boolean;
  mobileNumber: string;
  departmentId?: number;
  designation: string;
  isActive: boolean;
}