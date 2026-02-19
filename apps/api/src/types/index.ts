import { Request } from 'express';

export type UserRole = 'user' | 'provider' | 'admin';

export interface UserPayload {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  emailVerified?: boolean;
}

export interface JwtPayload extends UserPayload {
  iat?: number;
  exp?: number;
}

export interface ProviderProfilePayload {
  id: number;
  userId: number;
  bio: string | null;
  experienceYears: number | null;
  profileImage: string | null;
  isVerified: boolean;
  rating: number;
  totalReviews: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      providerProfile?: ProviderProfilePayload;
    }
  }
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]> | string[];
}

export interface LoginResponse {
  token: string;
  user: UserPayload;
}
