const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]> | string[];
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

/** Authenticated request for user-scoped endpoints */
export async function userApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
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

/** Public request (no auth) for listing services and service detail */
export async function publicApi<T>(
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
  if (!res.ok) throw { status: res.status, ...json };
  return json as ApiResponse<T>;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  phone: string | null;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface ServiceSection {
  id: number;
  title: string;
}

export interface ServiceImage {
  id: number;
  imageUrl: string;
}

export interface ProviderInfo {
  id: number;
  rating: number;
  totalReviews: number;
  userId: number;
  User?: { id: number; name: string };
}

export interface PublicService {
  id: number;
  providerId: number;
  sectionId: number | null;
  categoryId: number;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  ServiceImages?: ServiceImage[];
  Category?: Category;
  ServiceSection?: ServiceSection | null;
  ProviderProfile?: ProviderInfo;
}

export type BookingStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled';

export interface UserBooking {
  id: number;
  userId: number;
  serviceId: number;
  providerId: number;
  bookingDate: string;
  bookingTime: string;
  status: BookingStatus;
  totalPrice: number;
  notes: string | null;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
  Service?: {
    id: number;
    title: string;
    price: number;
    durationMinutes: number;
    description?: string;
  };
  ProviderProfile?: {
    id: number;
    rating: number;
    totalReviews: number;
    User?: { id: number; name: string; email?: string };
  };
}

export const userEndpoints = {
  profile: {
    get: () => userApi<UserProfile>('/user/me'),
    update: (data: Partial<{ name: string; email: string; phone: string; profileImage: string; password: string }>) =>
      userApi<UserProfile>('/user/me', { method: 'PUT', body: JSON.stringify(data) }),
  },
  services: {
    list: (params?: { categoryId?: number; search?: string; page?: number; limit?: number }) => {
      const sp = new URLSearchParams();
      if (params?.categoryId) sp.set('categoryId', String(params.categoryId));
      if (params?.search) sp.set('search', params.search);
      if (params?.page != null) sp.set('page', String(params.page));
      if (params?.limit != null) sp.set('limit', String(params.limit));
      const q = sp.toString();
      return publicApi<{ items: PublicService[]; total: number; page: number; limit: number; totalPages: number }>(
        q ? `/services?${q}` : '/services'
      );
    },
    get: (id: number) => publicApi<PublicService>(`/services/${id}`),
    getAvailability: (id: number) =>
      publicApi<{ weeklySchedule: { dayOfWeek: number; startTime: string; endTime: string }[] }>(`/services/${id}/availability`),
    getSlots: (id: number, date: string) =>
      publicApi<{ slots: { time: string; available: boolean }[] }>(`/services/${id}/slots?date=${date}`),
  },
  bookings: {
    list: (status?: BookingStatus) =>
      userApi<UserBooking[]>(status ? `/bookings?status=${status}` : '/bookings'),
    get: (id: number) => userApi<UserBooking>(`/bookings/${id}`),
    create: (data: { serviceId: number; bookingDate: string; bookingTime: string; notes?: string }) =>
      userApi<UserBooking>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    cancel: (id: number) =>
      userApi<UserBooking>(`/bookings/${id}/cancel`, { method: 'PUT' }),
  },
};
