import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as providerProfileService from '../services/providerProfileService';
import * as providerServiceService from '../services/providerServiceService';
import * as providerAvailabilityService from '../services/providerAvailabilityService';
import * as providerBookingService from '../services/providerBookingService';
import * as providerSectionService from '../services/providerSectionService';
import { sendSuccess, sendError } from '../utils/response';
import type { BookingStatus } from '../models/Booking';

export async function uploadImages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const files = (req as Request & { files?: Express.Multer.File[] }).files;
    if (!files?.length) {
      sendError(res, 'No files uploaded', 400);
      return;
    }
    const baseUrl = process.env.API_BASE_URL || '';
    const urls = files.map((f) => (baseUrl ? `${baseUrl.replace(/\/$/, '')}/uploads/${f.filename}` : `/uploads/${f.filename}`));
    sendSuccess(res, { urls }, 'Uploaded');
  } catch (err) {
    next(err);
  }
}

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

export async function getOrCreateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const profile = await providerProfileService.getOrCreateProviderProfile(userId);
    sendSuccess(res, profile, 'Profile retrieved');
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const userId = req.user!.id;
    const { bio, experienceYears, profileImage } = req.body;
    const profile = await providerProfileService.updateProviderProfile(userId, {
      bio,
      experienceYears,
      profileImage,
    });
    sendSuccess(res, profile, 'Profile updated');
  } catch (err) {
    next(err);
  }
}

// Sections
export async function createSection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const { title, description } = req.body;
    const section = await providerSectionService.createSection(providerId, { title, description });
    sendSuccess(res, section, 'Section created', 201);
  } catch (err) {
    next(err);
  }
}

export async function getMySections(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const sections = await providerSectionService.getMySections(providerId);
    sendSuccess(res, sections, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function updateSection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const sectionId = parseInt(String(req.params.id), 10);
    const { title, description } = req.body;
    const section = await providerSectionService.updateSection(sectionId, providerId, { title, description });
    if (!section) {
      sendError(res, 'Section not found', 404);
      return;
    }
    sendSuccess(res, section, 'Section updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteSection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const sectionId = parseInt(String(req.params.id), 10);
    const deleted = await providerSectionService.deleteSection(sectionId, providerId);
    if (!deleted) {
      sendError(res, 'Section not found', 404);
      return;
    }
    sendSuccess(res, null, 'Section deleted');
  } catch (err) {
    next(err);
  }
}

// Services
export async function createService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const { title, description, price, durationMinutes, categoryId, sectionId, imageUrls } = req.body;
    const service = await providerServiceService.createService(providerId, {
      title,
      description,
      price: Number(price),
      durationMinutes: Number(durationMinutes),
      categoryId: Number(categoryId),
      sectionId: sectionId != null ? Number(sectionId) : undefined,
      imageUrls: Array.isArray(imageUrls) ? imageUrls : undefined,
    });
    sendSuccess(res, service, 'Service created', 201);
  } catch (err) {
    next(err);
  }
}

export async function getMyServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const services = await providerServiceService.getMyServices(providerId);
    sendSuccess(res, services, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function updateService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const serviceId = parseInt(String(req.params.id), 10);
    const { title, description, price, durationMinutes, categoryId, sectionId, isActive, imageUrls } = req.body;
    const service = await providerServiceService.updateService(serviceId, providerId, {
      title,
      description,
      price: price != null ? Number(price) : undefined,
      durationMinutes: durationMinutes != null ? Number(durationMinutes) : undefined,
      categoryId: categoryId != null ? Number(categoryId) : undefined,
      sectionId: sectionId !== undefined ? (sectionId === null || sectionId === '' ? null : Number(sectionId)) : undefined,
      isActive,
      imageUrls: Array.isArray(imageUrls) ? imageUrls : undefined,
    });
    if (!service) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, service, 'Service updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const serviceId = parseInt(String(req.params.id), 10);
    const deleted = await providerServiceService.deleteService(serviceId, providerId);
    if (!deleted) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, null, 'Service deleted');
  } catch (err) {
    next(err);
  }
}

// Availability
export async function getAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const slots = await providerAvailabilityService.getAvailability(providerId);
    sendSuccess(res, slots, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function setAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const { slots } = req.body;
    const result = await providerAvailabilityService.setAvailability(providerId, slots);
    sendSuccess(res, result, 'Availability updated');
  } catch (err) {
    next(err);
  }
}

// Bookings
export async function getMyBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const status = req.query.status as BookingStatus | undefined;
    const bookings = await providerBookingService.getProviderBookings(providerId, status);
    sendSuccess(res, bookings, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const providerId = await ensureProviderId(req, res);
    if (providerId === null) return;
    const bookingId = parseInt(String(req.params.id), 10);
    const { status } = req.body;
    const booking = await providerBookingService.updateBookingStatus(bookingId, providerId, status);
    if (!booking) {
      sendError(res, 'Booking not found or invalid status', 404);
      return;
    }
    sendSuccess(res, booking, 'Booking status updated');
  } catch (err) {
    next(err);
  }
}

async function ensureProviderId(req: Request, _res: Response): Promise<number | null> {
  if (req.providerProfile) return req.providerProfile.id;
  const userId = req.user!.id;
  const profile = await providerProfileService.getOrCreateProviderProfile(userId);
  return profile.id;
}
