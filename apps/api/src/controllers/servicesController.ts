import { Request, Response, NextFunction } from 'express';
import * as publicServiceService from '../services/publicServiceService';
import { sendSuccess, sendError } from '../utils/response';

export async function listServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categoryId = req.query.categoryId ? parseInt(String(req.query.categoryId), 10) : undefined;
    const search = req.query.search ? String(req.query.search) : undefined;
    const page = req.query.page ? parseInt(String(req.query.page), 10) : undefined;
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : undefined;
    const filters = {
      ...(categoryId && !isNaN(categoryId) ? { categoryId } : {}),
      ...(search ? { search } : {}),
      ...(page && !isNaN(page) ? { page } : {}),
      ...(limit && !isNaN(limit) ? { limit } : {}),
    };
    const result = await publicServiceService.listServices(filters);
    sendSuccess(res, result, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function getService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      sendError(res, 'Invalid service ID', 400);
      return;
    }
    const service = await publicServiceService.getServiceById(id);
    if (!service) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, service, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function getServiceAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      sendError(res, 'Invalid service ID', 400);
      return;
    }
    const schedule = await publicServiceService.getWeeklyAvailabilityByServiceId(id);
    if (schedule === null) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, { weeklySchedule: schedule }, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function getServiceSlots(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    const date = String(req.query.date || '').trim();
    if (isNaN(id)) {
      sendError(res, 'Invalid service ID', 400);
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      sendError(res, 'Valid date (YYYY-MM-DD) required', 400);
      return;
    }
    const slots = await publicServiceService.getSlotsForDate(id, date);
    if (slots === null) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, { slots }, 'OK');
  } catch (err) {
    next(err);
  }
}
