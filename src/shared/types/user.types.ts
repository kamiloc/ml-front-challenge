export interface UserData {
  id: string;
  fullname: string;
  email: string;
  countryId: string;
  address: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  success: boolean;
  data: UserData | null;
  message?: string;
}

export interface UserFormData {
  fullname: string;
  countryId: string;
  address: string;
}

export interface TokenValidation {
  valid: boolean;
  userId?: string;
  expiresAt?: string;
}