const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function getApiBase() {
  return API_BASE;
}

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

export async function providerApi<T>(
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

export interface ProviderProfile {
  id: number;
  userId: number;
  bio: string | null;
  experienceYears: number | null;
  profileImage: string | null;
  isVerified: boolean;
  rating: number;
  totalReviews: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface ServiceSection {
  id: number;
  providerId: number;
  title: string;
  description: string | null;
}

export interface ServiceImage {
  id: number;
  imageUrl: string;
}

export interface Service {
  id: number;
  providerId: number;
  sectionId: number | null;
  categoryId: number;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  Category?: Category;
  ServiceSection?: ServiceSection | null;
  ServiceImages?: ServiceImage[];
}

export interface AvailabilitySlot {
  id?: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface Booking {
  id: number;
  userId: number;
  serviceId: number;
  providerId: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  totalPrice: number;
  notes: string | null;
  paymentStatus: string;
  Service?: { id: number; title: string; price: number; durationMinutes: number };
  User?: { id: number; name: string; email: string };
}

export const providerEndpoints = {
  profile: { get: () => providerApi<ProviderProfile>('/provider/profile'), update: (data: object) => providerApi<ProviderProfile>('/provider/profile', { method: 'PUT', body: JSON.stringify(data) }) },
  categories: () => providerApi<Category[]>('/categories'),
  sections: {
    list: () => providerApi<ServiceSection[]>('/provider/sections'),
    create: (data: { title: string; description?: string }) => providerApi<ServiceSection>('/provider/sections', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: object) => providerApi<ServiceSection>(`/provider/sections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => providerApi<unknown>(`/provider/sections/${id}`, { method: 'DELETE' }),
  },
  services: {
    list: () => providerApi<Service[]>('/provider/services'),
    create: (data: object) => providerApi<Service>('/provider/services', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: object) => providerApi<Service>(`/provider/services/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => providerApi<unknown>(`/provider/services/${id}`, { method: 'DELETE' }),
  },
  availability: {
    get: () => providerApi<AvailabilitySlot[]>('/provider/availability'),
    set: (slots: AvailabilitySlot[]) => providerApi<AvailabilitySlot[]>('/provider/availability', { method: 'PUT', body: JSON.stringify({ slots }) }),
  },
  bookings: {
    list: (status?: string) => providerApi<Booking[]>(status ? `/provider/bookings?status=${status}` : '/provider/bookings'),
    updateStatus: (id: number, status: string) => providerApi<Booking>(`/provider/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  },
  uploadImages: async (files: File[]): Promise<ApiResponse<{ urls: string[] }>> => {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    const res = await fetch(`${API_BASE}/provider/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw { status: res.status, ...json };
    const data = json as ApiResponse<{ urls: string[] }>;
    if (data.data?.urls) {
      data.data.urls = data.data.urls.map((u) => (u.startsWith('http') ? u : `${API_BASE.replace(/\/$/, '')}${u}`));
    }
    return data;
  },
};
