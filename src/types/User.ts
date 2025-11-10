// Types for frontend that match the backend Mongoose User schema

export const ROLES = ["admin", "teacher", "student"] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUS = ["pending", "approved", "rejected"] as const;
export type UserStatus = (typeof USER_STATUS)[number];

export interface User {
  _id?: string; // Mongo ObjectId as string on the client
  firstName: string;
  lastName: string;
  email: string;
  // password should not normally be sent to the client, include optionally for forms
  password?: string;
  role: Role;
  status?: UserStatus;
  approvalToken?: string | null;
  approvalExpires?: string | null; // ISO date string
  approvedAt?: string | null;
  rejectedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

// Payload for registration form
export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}

// Payload for login form
export interface LoginPayload {
  email: string;
  password: string;
}

// Backend response containing a user and token
export interface AuthResponse {
  user: User;
  token: string;
}
