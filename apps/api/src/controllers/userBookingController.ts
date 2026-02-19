import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as userBookingService from '../services/userBookingService';
import { sendSuccess, sendError } from '../utils/response';
import type { BookingStatus } from '../models/Booking';

function validationError(res: Response, errors: ReturnType<typeof validationResult>): boolean {
  if (!errors.isEmpty()) {
    const mapped: Record<string, string[]> = {};
    for (const e of errors.array()) {
      const key = 'path' in e ? (e as { path: string }).path : 'field';
      if (!mapped[key]) mapped[key] = [];
      mapped[key].push(e.msg);
    }
    sendError(res, 'Validation failed', 400, mapped);
    return true;
  }
  return false;
}

export async function createBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const userId = req.user!.id;
    const { serviceId, bookingDate, bookingTime, notes } = req.body;
    const booking = await userBookingService.createBooking(
      userId,
      parseInt(serviceId, 10),
      bookingDate,
      bookingTime,
      notes
    );
    if (!booking) {
      sendError(res, 'Service not found or inactive', 404);
      return;
    }
    sendSuccess(res, booking, 'Booking created', 201);
  } catch (err: unknown) {
    const e = err as Error & { statusCode?: number };
    sendError(res, e.message, e.statusCode ?? 400);
  }
}

export async function listMyBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const status = req.query.status as BookingStatus | undefined;
    const bookings = await userBookingService.listUserBookings(req.user!.id, status);
    sendSuccess(res, bookings, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function getBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      sendError(res, 'Invalid booking ID', 400);
      return;
    }
    const booking = await userBookingService.getBookingById(id, req.user!.id);
    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }
    sendSuccess(res, booking, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      sendError(res, 'Invalid booking ID', 400);
      return;
    }
    const booking = await userBookingService.cancelBooking(id, req.user!.id);
    if (!booking) {
      sendError(res, 'Booking not found', 404);
      return;
    }
    sendSuccess(res, booking, 'Booking cancelled');
  } catch (err: unknown) {
    const e = err as Error & { statusCode?: number };
    next(e);
  }
}
