import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';
import { UserRole } from '../types';

/** Restricts route to requests whose JWT has one of the allowed roles. */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required.', 401);
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      sendError(res, 'Insufficient permissions.', 403);
      return;
    }
    next();
  };
}

/** Alias for requireRole for clarity in route definitions. */
export const authorizeRoles = requireRole;

export const requireProvider = requireRole('provider');
export const requireAdmin = requireRole('admin');
export const requireUser = requireRole('user');
