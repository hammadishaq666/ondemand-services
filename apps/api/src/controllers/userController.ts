import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as userService from '../services/userService';
import { sendSuccess, sendError } from '../utils/response';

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

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const profile = await userService.getProfile(req.user!.id);
    if (!profile) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, profile, 'OK');
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (validationError(res, validationResult(req))) return;
    const { name, email, phone, profileImage, password } = req.body;
    const profile = await userService.updateProfile(req.user!.id, {
      name,
      email,
      phone,
      profileImage,
      password,
    });
    if (!profile) {
      sendError(res, 'User not found', 404);
      return;
    }
    sendSuccess(res, profile, 'Profile updated');
  } catch (err) {
    next(err);
  }
}
