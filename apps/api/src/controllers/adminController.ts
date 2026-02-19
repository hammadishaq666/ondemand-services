import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/adminService';
import { sendSuccess, sendError } from '../utils/response';

export async function getDashboard(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await adminService.getDashboardStats();
    sendSuccess(res, stats, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const role = req.query.role as string | undefined;
    const search = req.query.search as string | undefined;
    const page = req.query.page != null ? Number(req.query.page) : undefined;
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    const result = await adminService.listUsers({
      role: role as 'user' | 'provider' | 'admin' | undefined,
      search,
      page,
      limit,
    });
    sendSuccess(res, result, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function getUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 'Invalid user ID', 400);
      return;
    }
    const user = await adminService.getUserById(id);
    if (!user) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, user, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function listServices(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categoryId = req.query.categoryId != null ? Number(req.query.categoryId) : undefined;
    const isActive = req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined;
    const search = req.query.search as string | undefined;
    const page = req.query.page != null ? Number(req.query.page) : undefined;
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    const result = await adminService.listAllServices({
      categoryId,
      isActive,
      search,
      page,
      limit,
    });
    sendSuccess(res, result, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function updateService(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 'Invalid service ID', 400);
      return;
    }
    const isActive = req.body.isActive;
    const service = await adminService.updateServiceByAdmin(id, {
      isActive: typeof isActive === 'boolean' ? isActive : undefined,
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

export async function deleteService(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      sendError(res, 'Invalid service ID', 400);
      return;
    }
    const deleted = await adminService.deleteServiceByAdmin(id);
    if (!deleted) {
      sendError(res, 'Service not found', 404);
      return;
    }
    sendSuccess(res, { id }, 'Service deleted');
  } catch (err) {
    next(err);
  }
}

export async function listBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = req.query.status as string | undefined;
    const page = req.query.page != null ? Number(req.query.page) : undefined;
    const limit = req.query.limit != null ? Number(req.query.limit) : undefined;
    const result = await adminService.listAllBookings({ status, page, limit });
    sendSuccess(res, result, 'OK');
  } catch (err) {
    next(err);
  }
}
