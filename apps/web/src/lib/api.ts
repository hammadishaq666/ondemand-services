const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]> | string[];
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw { status: res.status, ...json };
  }
  return json as ApiResponse<T>;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
  emailVerified?: boolean;
}

export type LoginSuccess = { token: string; user: AuthUser };
export type LoginRoleSelection = { message: string; roles: string[] };

export const authApi = {
  register: (body: { name: string; email: string; password: string; role: 'user' | 'provider' }) =>
    api<{ id: number; email: string; name: string; role: string; verificationEmailSent?: boolean }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(body) }
    ),
  login: (body: { email: string; password: string }) =>
    api<LoginSuccess | LoginRoleSelection>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  loginWithRole: (body: { email: string; password: string; role: string }) =>
    api<LoginSuccess>('/auth/login/select-role', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  sendVerificationOtp: (email: string) =>
    api<{ email: string }>('/auth/send-verification-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyEmail: (body: { email: string; otp: string }) =>
    api<{ user: { id: number; email: string; name: string; role: string; emailVerified?: boolean } }>(
      '/auth/verify-email',
      { method: 'POST', body: JSON.stringify(body) }
    ),
};
