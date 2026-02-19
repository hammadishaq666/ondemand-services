const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]> | string[];
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, ...json };
  return json as ApiResponse<T>;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalProviders: number;
  totalServices: number;
  activeServices: number;
  totalBookings: number;
  pendingBookings: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  phone: string | null;
  profileImage: string | null;
  createdAt: string;
}

export interface AdminService {
  id: number;
  providerId: number;
  categoryId: number;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  Category?: { id: number; name: string; slug: string };
  ProviderProfile?: {
    id: number;
    userId: number;
    User?: { id: number; name: string; email: string };
  };
  ServiceImages?: { id: number; imageUrl: string }[];
}

export interface AdminBooking {
  id: number;
  userId: number;
  serviceId: number;
  providerId: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  totalPrice: number;
  paymentStatus: string;
  User?: { id: number; name: string; email: string };
  Service?: { id: number; title: string; price: number; Category?: { name: string } };
  ProviderProfile?: { id: number; User?: { id: number; name: string; email: string } };
}

export const adminEndpoints = {
  dashboard: () => adminFetch<AdminDashboardStats>('/admin/dashboard'),
  users: (params?: { role?: string; search?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.role) q.set('role', params.role);
    if (params?.search) q.set('search', params.search);
    if (params?.page != null) q.set('page', String(params.page));
    if (params?.limit != null) q.set('limit', String(params.limit));
    const query = q.toString();
    return adminFetch<PaginatedResult<AdminUser>>(`/admin/users${query ? `?${query}` : ''}`);
  },
  user: (id: number) => adminFetch<AdminUser & { ProviderProfile?: unknown }>(`/admin/users/${id}`),
  services: (params?: { categoryId?: number; isActive?: boolean; search?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.categoryId != null) q.set('categoryId', String(params.categoryId));
    if (params?.isActive !== undefined) q.set('isActive', String(params.isActive));
    if (params?.search) q.set('search', params.search);
    if (params?.page != null) q.set('page', String(params.page));
    if (params?.limit != null) q.set('limit', String(params.limit));
    const query = q.toString();
    return adminFetch<PaginatedResult<AdminService>>(`/admin/services${query ? `?${query}` : ''}`);
  },
  updateService: (id: number, data: { isActive?: boolean }) =>
    adminFetch<AdminService>(`/admin/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteService: (id: number) =>
    adminFetch<{ id: number }>(`/admin/services/${id}`, { method: 'DELETE' }),
  bookings: (params?: { status?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.page != null) q.set('page', String(params.page));
    if (params?.limit != null) q.set('limit', String(params.limit));
    const query = q.toString();
    return adminFetch<PaginatedResult<AdminBooking>>(`/admin/bookings${query ? `?${query}` : ''}`);
  },
};
