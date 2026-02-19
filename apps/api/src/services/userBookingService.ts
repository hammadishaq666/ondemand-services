import { Op } from 'sequelize';
import { Booking, Service, ProviderProfile, User, ProviderAvailability } from '../models';
import type { BookingStatus } from '../models/Booking';

function getDayOfWeek(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  return d.getDay();
}

function timeInRange(slotStart: string, slotEnd: string, bookingTime: string): boolean {
  const toMins = (t: string) => {
    const [h, m] = (t.slice(0, 5).split(':')).map(Number);
    return h * 60 + m;
  };
  const b = toMins(bookingTime);
  const s = toMins(slotStart);
  const e = toMins(slotEnd);
  return b >= s && b < e;
}

export async function isProviderAvailable(
  providerId: number,
  bookingDate: string,
  bookingTime: string
): Promise<boolean> {
  const dayOfWeek = getDayOfWeek(bookingDate);
  const slot = await ProviderAvailability.findOne({
    where: { providerId, dayOfWeek, isAvailable: true },
  });
  if (!slot) return false;
  const start = String(slot.startTime).slice(0, 5);
  const end = String(slot.endTime).slice(0, 5);
  const time = String(bookingTime).slice(0, 5);
  return timeInRange(start, end, time);
}

export async function hasExistingBooking(
  providerId: number,
  bookingDate: string,
  bookingTime: string,
  excludeBookingId?: number
): Promise<boolean> {
  const time = String(bookingTime).slice(0, 5);
  const all = await Booking.findAll({
    where: {
      providerId,
      bookingDate,
      status: { [Op.in]: ['Pending', 'Accepted'] as BookingStatus[] },
    },
  });
  return all.some(
    (b) => String(b.bookingTime).slice(0, 5) === time && (!excludeBookingId || b.id !== excludeBookingId)
  );
}

export async function createBooking(
  userId: number,
  serviceId: number,
  bookingDate: string,
  bookingTime: string,
  notes?: string
) {
  const service = await Service.findByPk(serviceId);
  if (!service || !service.isActive) return null;
  const providerId = service.providerId;
  const available = await isProviderAvailable(providerId, bookingDate, bookingTime);
  if (!available) {
    const err = new Error('Provider is not available at the selected date and time');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }
  const conflict = await hasExistingBooking(providerId, bookingDate, bookingTime);
  if (conflict) {
    const err = new Error('This time slot is already booked');
    (err as Error & { statusCode?: number }).statusCode = 409;
    throw err;
  }
  const totalPrice = Number(service.price);
  const timeStr = String(bookingTime).slice(0, 5);
  const booking = await Booking.create({
    userId,
    serviceId,
    providerId,
    bookingDate,
    bookingTime: timeStr,
    totalPrice,
    notes: notes?.trim() || null,
  });
  return booking;
}

export async function listUserBookings(userId: number, status?: BookingStatus) {
  const where: { userId: number; status?: BookingStatus } = { userId };
  if (status) where.status = status;
  return Booking.findAll({
    where,
    include: [
      { model: Service, as: 'Service', attributes: ['id', 'title', 'price', 'durationMinutes', 'description'] },
      {
        model: ProviderProfile,
        as: 'ProviderProfile',
        attributes: ['id', 'rating', 'totalReviews'],
        include: [{ model: User, as: 'User', attributes: ['id', 'name'] }],
      },
    ],
    order: [['bookingDate', 'DESC'], ['bookingTime', 'DESC']],
  });
}

export async function getBookingById(bookingId: number, userId: number) {
  return Booking.findOne({
    where: { id: bookingId, userId },
    include: [
      { model: Service, as: 'Service', attributes: ['id', 'title', 'price', 'durationMinutes', 'description'] },
      {
        model: ProviderProfile,
        as: 'ProviderProfile',
        attributes: ['id', 'rating', 'totalReviews'],
        include: [{ model: User, as: 'User', attributes: ['id', 'name', 'email'] }],
      },
    ],
  });
}

export async function cancelBooking(bookingId: number, userId: number): Promise<Booking | null> {
  const booking = await Booking.findOne({ where: { id: bookingId, userId } });
  if (!booking) return null;
  if (booking.status !== 'Pending' && booking.status !== 'Accepted') {
    const err = new Error('Only pending or accepted bookings can be cancelled');
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }
  await booking.update({ status: 'Cancelled' });
  return booking;
}
