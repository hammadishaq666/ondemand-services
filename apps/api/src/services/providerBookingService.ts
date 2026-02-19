import { Booking, Service, User } from '../models';
import type { BookingStatus } from '../models/Booking';

export async function getProviderBookings(providerId: number, status?: BookingStatus) {
  const where: { providerId: number; status?: BookingStatus } = { providerId };
  if (status) where.status = status;
  return Booking.findAll({
    where,
    include: [
      { model: Service, as: 'Service', attributes: ['id', 'title', 'price', 'durationMinutes'] },
      { model: User, as: 'User', attributes: ['id', 'name', 'email'] },
    ],
    order: [['bookingDate', 'ASC'], ['bookingTime', 'ASC']],
  });
}

export async function updateBookingStatus(
  bookingId: number,
  providerId: number,
  status: BookingStatus
): Promise<Booking | null> {
  const allowed: BookingStatus[] = ['Accepted', 'Rejected', 'Completed', 'Cancelled'];
  if (!allowed.includes(status)) return null;
  const booking = await Booking.findOne({ where: { id: bookingId, providerId } });
  if (!booking) return null;
  await booking.update({ status });
  return booking;
}
