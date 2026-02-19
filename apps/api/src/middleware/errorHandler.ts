import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'SequelizeUniqueConstraintError') {
    message = 'An account with this email already exists for this role.';
    sendError(res, message, 409);
    return;
  }
  if (err.name === 'SequelizeValidationError') {
    message = 'Validation error';
    sendError(res, message, 400);
    return;
  }
  if (err.name && err.name.startsWith('Sequelize')) {
    message = 'Database error';
    const seqErr = err as Error & { parent?: { message?: string }; original?: { message?: string } };
    const detail = seqErr.parent?.message ?? seqErr.original?.message ?? seqErr.message;
    console.error('Sequelize error:', err.name, detail);
    sendError(res, message, 500);
    return;
  }
  if ((err as AppError).code === 'LIMIT_FILE_SIZE') {
    message = 'File too large (max 5MB)';
    sendError(res, message, 400);
    return;
  }
  if (err.message?.includes('Only images')) {
    sendError(res, err.message, 400);
    return;
  }

  sendError(res, message, statusCode);
}
