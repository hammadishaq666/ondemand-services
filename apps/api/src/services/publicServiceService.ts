import { Op } from 'sequelize';
import type { WhereOptions } from 'sequelize';
import { Service, ServiceImage, Category, ServiceSection, ProviderProfile, User, ProviderAvailability, Booking } from '../models';
import type { BookingStatus } from '../models/Booking';

function getDayOfWeek(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  return d.getDay();
}

function timeToMins(t: string): number {
  const [h, m] = String(t).slice(0, 5).split(':').map(Number);
  return h * 60 + m;
}

function minsToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Slots at interval of durationMinutes; each slot is the start time of a possible booking of that length */
function* slotStartsBetween(startTime: string, endTime: string, durationMinutes: number): Generator<string> {
  let mins = timeToMins(startTime);
  const endMins = timeToMins(endTime);
  while (mins + durationMinutes <= endMins) {
    yield minsToTime(mins);
    mins += durationMinutes;
  }
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 48;

export interface ListServicesOptions {
  categoryId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedServicesResult {
  items: Awaited<ReturnType<typeof Service.findAll>>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function listServices(filters?: ListServicesOptions): Promise<PaginatedServicesResult> {
  const where: WhereOptions = { isActive: true };
  if (filters?.categoryId) where.categoryId = filters.categoryId;
  const searchTerm = filters?.search?.trim();
  const whereWithSearch: WhereOptions =
    searchTerm
      ? {
          ...where,
          [Op.or]: [
            { title: { [Op.like]: `%${searchTerm}%` } },
            { description: { [Op.like]: `%${searchTerm}%` } },
          ],
        }
      : where;

  const page = Math.max(1, filters?.page ?? DEFAULT_PAGE);
  const limit = Math.min(MAX_LIMIT, Math.max(1, filters?.limit ?? DEFAULT_LIMIT));
  const offset = (page - 1) * limit;

  const { rows, count } = await Service.findAndCountAll({
    where: whereWithSearch,
    include: [
      { model: ServiceImage, as: 'ServiceImages', attributes: ['id', 'imageUrl'], limit: 3 },
      { model: Category, as: 'Category', attributes: ['id', 'name', 'slug'] },
      { model: ServiceSection, as: 'ServiceSection', attributes: ['id', 'title'], required: false },
      {
        model: ProviderProfile,
        as: 'ProviderProfile',
        attributes: ['id', 'rating', 'totalReviews', 'userId'],
        include: [{ model: User, as: 'User', attributes: ['id', 'name'] }],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  const total = Number(count);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items: rows,
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getServiceById(serviceId: number) {
  return Service.findOne({
    where: { id: serviceId, isActive: true },
    include: [
      { model: ServiceImage, as: 'ServiceImages', attributes: ['id', 'imageUrl'] },
      { model: Category, as: 'Category', attributes: ['id', 'name', 'slug', 'description'] },
      { model: ServiceSection, as: 'ServiceSection', attributes: ['id', 'title'], required: false },
      {
        model: ProviderProfile,
        as: 'ProviderProfile',
        attributes: ['id', 'rating', 'totalReviews', 'userId'],
        include: [{ model: User, as: 'User', attributes: ['id', 'name'] }],
      },
  ],
  });
}

export interface WeeklyScheduleSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export async function getWeeklyAvailabilityByServiceId(serviceId: number): Promise<WeeklyScheduleSlot[] | null> {
  const service = await Service.findOne({ where: { id: serviceId, isActive: true }, attributes: ['id', 'providerId'] });
  if (!service) return null;
  const rows = await ProviderAvailability.findAll({
    where: { providerId: service.providerId, isAvailable: true },
    attributes: ['dayOfWeek', 'startTime', 'endTime'],
  });
  return rows.map((r) => ({
    dayOfWeek: r.dayOfWeek,
    startTime: String(r.startTime).slice(0, 5),
    endTime: String(r.endTime).slice(0, 5),
  }));
}

export interface TimeSlotOption {
  time: string;
  available: boolean;
}

export async function getSlotsForDate(serviceId: number, date: string): Promise<TimeSlotOption[] | null> {
  const service = await Service.findOne({
    where: { id: serviceId, isActive: true },
    attributes: ['id', 'providerId', 'durationMinutes'],
  });
  if (!service) return null;
  const durationMinutes = Number(service.durationMinutes) || 60;
  const dayOfWeek = getDayOfWeek(date);
  const schedule = await ProviderAvailability.findOne({
    where: { providerId: service.providerId, dayOfWeek, isAvailable: true },
  });
  if (!schedule) return [];
  const start = String(schedule.startTime).slice(0, 5);
  const end = String(schedule.endTime).slice(0, 5);
  const slotTimes = [...slotStartsBetween(start, end, durationMinutes)];

  const existing = await Booking.findAll({
    where: {
      providerId: service.providerId,
      bookingDate: date,
      status: { [Op.in]: ['Pending', 'Accepted'] as BookingStatus[] },
    },
    attributes: ['bookingTime'],
    include: [{ model: Service, as: 'Service', attributes: ['durationMinutes'], required: true }],
  });

  function overlaps(slotStartMins: number, slotDuration: number, bookStartMins: number, bookDuration: number): boolean {
    const slotEnd = slotStartMins + slotDuration;
    const bookEnd = bookStartMins + bookDuration;
    return slotStartMins < bookEnd && bookStartMins < slotEnd;
  }

  return slotTimes.map((time) => {
    const slotStartMins = timeToMins(time);
    const blocked = existing.some((b) => {
      const bookStartMins = timeToMins(String(b.bookingTime).slice(0, 5));
      const bookDuration = Number((b as Booking & { Service?: { durationMinutes: number } }).Service?.durationMinutes) || 60;
      return overlaps(slotStartMins, durationMinutes, bookStartMins, bookDuration);
    });
    return { time, available: !blocked };
  });
}
