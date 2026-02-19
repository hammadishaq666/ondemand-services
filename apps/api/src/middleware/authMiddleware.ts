import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { sendError } from '../utils/response';

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 'Access denied. No token provided.', 401);
    return;
  }
  const token = authHeader.slice(7);
  try {
    const decoded = authService.verifyToken(token);
    req.user = decoded;
    next();
  } catch {
    sendError(res, 'Invalid or expired token.', 401);
  }
}
