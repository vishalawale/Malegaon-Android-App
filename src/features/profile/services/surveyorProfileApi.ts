
import {apiClient} from '@shared/service/apiClient';

import type {
  SurveyorProfile,
  SurveyorProfileUpdateRequest,
  ChangePasswordRequest,
} from '../models/surveyorProfileTypes';



import {wardService} from '@features/citizens/service/wardService';

type EmployeeApiItem = {
  employeeId?: number;
  id?: number;
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  emailAddress?: string;
  mobileNumber?: string;
  designation?: string;
  departmentId?: number;
  wardId?: number;
  wardName?: string;
  isActive?: boolean;
  status?: string;
};

type EmployeeListResponse =
  | EmployeeApiItem[]
  | {
      data?:
        | EmployeeApiItem[]
        | {
            data?: EmployeeApiItem[];
            items?: EmployeeApiItem[];
          };
      items?: EmployeeApiItem[];
    };

// Extract employee list from API response
const extractEmployees = (
  response: EmployeeListResponse,
): EmployeeApiItem[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (response.data && !Array.isArray(response.data)) {
    if (Array.isArray(response.data.data)) {
      return response.data.data;
    }

    if (Array.isArray(response.data.items)) {
      return response.data.items;
    }
  }

  if (Array.isArray(response.items)) {
    return response.items;
  }

  return [];
};

// Extract single employee from API response
const extractEmployee = (response: any): EmployeeApiItem => {
  let result = response;

  while (
    result &&
    !Array.isArray(result) &&
    typeof result === 'object' &&
    result.data &&
    typeof result.data === 'object'
  ) {
    result = result.data;
  }

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error('Employee details not found.');
  }

  return result as EmployeeApiItem;
};

// Map API employee data to profile model
const mapEmployeeToProfile = (
  employee: EmployeeApiItem,
): SurveyorProfile => ({
  employeeId: employee.employeeId ?? employee.id ?? 0,

  employeeCode: employee.employeeCode ?? '',

  fullName:
    employee.fullName ??
    [employee.firstName, employee.lastName].filter(Boolean).join(' '),

  mobileNumber: employee.mobileNumber ?? '',

  emailAddress: employee.email ?? employee.emailAddress ?? '',

  designation: employee.designation ?? '',

  status:
    employee.status ??
    (employee.isActive === true
      ? 'Active'
      : employee.isActive === false
        ? 'Inactive'
        : '-'),

  wardName: employee.wardName ?? '',

  departmentId: employee.departmentId,

  wardId: employee.wardId,

  isActive: employee.isActive,
});

export const surveyorProfileApi = {
  // GET: Logged-in employee profile
  getLoggedInEmployee: async (
    email: string,
  ): Promise<SurveyorProfile> => {
    if (!email?.trim()) {
      throw new Error('Logged-in user email not found.');
    }

    try {
      const response = await apiClient.get<EmployeeListResponse>(
        '/api/Employees',
      );

      const employees = extractEmployees(response.data);

      const matchedEmployee = employees.find(item => {
        const employeeEmail = item.email ?? item.emailAddress ?? '';

        return (
          employeeEmail.trim().toLowerCase() === email.trim().toLowerCase()
        );
      });

      if (!matchedEmployee) {
        throw new Error('Logged-in employee profile not found.');
      }

      const employeeId =
        matchedEmployee.employeeId ?? matchedEmployee.id;

      if (!employeeId) {
        throw new Error('Employee ID not found.');
      }

      return await surveyorProfileApi.getEmployeeById(employeeId);
    } catch (error: unknown) {
      throw error;
    }
  },

  // GET: /api/Employees/{id}
  getEmployeeById: async (
    employeeId: number | string,
  ): Promise<SurveyorProfile> => {
    if (!employeeId) {
      throw new Error('Employee ID not found.');
    }

    try {
      const response = await apiClient.get(
        `/api/Employees/${employeeId}`,
      );

      const employee = extractEmployee(response.data);

      // Get Ward Name from Employee API
      let wardName = employee.wardName ?? '';

      // If Ward Name is missing, fetch it using Ward ID
      if (!wardName && employee.wardId) {
        try {
          const ward = await wardService.getWardById(employee.wardId);

          wardName = ward.name ?? '';

        } catch {
          // A missing ward name should not block profile loading.
        }
      }

      return {
        ...mapEmployeeToProfile(employee),
        wardName,
      };
    } catch (error: unknown) {
      throw error;
    }
  },

  // PUT: Update employee
  updateEmployee: async (
    employeeId: number | string,
    request: SurveyorProfileUpdateRequest,
  ): Promise<SurveyorProfile> => {
    if (!employeeId) {
      throw new Error('Employee ID not found.');
    }

    try {
      await apiClient.put(
        `/api/Employees/${employeeId}`,
        request,
      );

      return await surveyorProfileApi.getEmployeeById(employeeId);
    } catch (error: unknown) {
      throw error;
    }
  },

 // Update profile
updateProfile: async (
  profile: SurveyorProfile,
): Promise<SurveyorProfile> => {
  const employeeId = Number(profile.employeeId);

  if (!Number.isInteger(employeeId) || employeeId <= 0) {
    throw new Error('Invalid Employee ID.');
  }

  const nameParts = profile.fullName.trim().split(/\s+/);

  const request: SurveyorProfileUpdateRequest = {
    employeeId,
    employeeCode: profile.employeeCode,
    firstName: nameParts[0] ?? '',
    lastName: nameParts.slice(1).join(' '),
    email: profile.emailAddress.trim(),
    createLoginAccount: false,
    mobileNumber: profile.mobileNumber.trim(),
    departmentId: profile.departmentId,

    // Preserve existing designation; user cannot edit it.
    designation: profile.designation,

    isActive: profile.isActive ?? true,
  };

  return surveyorProfileApi.updateEmployee(employeeId, request);
},

// PUT: Change employee login password
changePassword: async (
  profile: SurveyorProfile,
  request: ChangePasswordRequest,
): Promise<void> => {
  const employeeId = Number(profile.employeeId);

  if (!Number.isInteger(employeeId) || employeeId <= 0) {
    throw new Error('Invalid Employee ID.');
  }

  const nameParts = profile.fullName.trim().split(/\s+/);

  const payload: SurveyorProfileUpdateRequest = {
    employeeId,
    employeeCode: profile.employeeCode,
    firstName: nameParts[0] ?? '',
    lastName: nameParts.slice(1).join(' '),
    email: profile.emailAddress.trim(),
    createLoginAccount: false,
    mobileNumber: profile.mobileNumber.trim(),
    departmentId: profile.departmentId,
    designation: profile.designation,
    isActive: profile.isActive ?? true,

    currentPassword: request.currentPassword,
    password: request.newPassword,
    confirmPassword: request.confirmPassword,
  };

  await apiClient.put(
    `/api/Employees/${employeeId}`,
    payload,
  );
},
};
