import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as authService from '../services/authService';
import { sendSuccess, sendError } from '../utils/response';
import { UserPayload } from '../types';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const mapped: Record<string, string[]> = {};
      for (const e of errors.array()) {
        const key = 'path' in e ? (e as { path: string }).path : 'field';
        if (!mapped[key]) mapped[key] = [];
        mapped[key].push(e.msg);
      }
      sendError(res, 'Validation failed', 400, mapped);
      return;
    }
    const { name, email, password } = req.body;
    const role = (req.body.role as 'user' | 'provider') || 'user';
    const user = await authService.register(name, email, password, role);
    const payload: UserPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'user' | 'provider' | 'admin',
    };
    let verificationEmailSent = false;
    let verificationEmailError: string | undefined;
    try {
      await authService.sendVerificationOtp(user.email);
      verificationEmailSent = true;
    } catch (sendErr) {
      const err = sendErr as Error & { statusCode?: number };
      verificationEmailError = err.message;
      console.error('Send verification OTP after register failed:', err.message);
      if (process.env.NODE_ENV !== 'production') {
        console.error('Full error:', err);
      }
    }
    sendSuccess(
      res,
      { ...payload, verificationEmailSent, ...(verificationEmailError && { verificationEmailError }) },
      verificationEmailSent ? 'User registered. Check your email for the verification code.' : 'User registered. You can request a verification code on the next screen.',
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const mapped: Record<string, string[]> = {};
      for (const e of errors.array()) {
        const key = 'path' in e ? (e as { path: string }).path : 'field';
        if (!mapped[key]) mapped[key] = [];
        mapped[key].push(e.msg);
      }
      sendError(res, 'Validation failed', 400, mapped);
      return;
    }
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    if ('requiresRoleSelection' in result && result.requiresRoleSelection) {
      sendSuccess(
        res,
        {
          message: 'Multiple roles found. Please select a role to login.',
          roles: result.roles.map((r) => r.toUpperCase()),
        },
        'Select role to continue'
      );
      return;
    }
    sendSuccess(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
}

export async function loginWithRole(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const mapped: Record<string, string[]> = {};
      for (const e of errors.array()) {
        const key = 'path' in e ? (e as { path: string }).path : 'field';
        if (!mapped[key]) mapped[key] = [];
        mapped[key].push(e.msg);
      }
      sendError(res, 'Validation failed', 400, mapped);
      return;
    }
    const { email, password, role } = req.body;
    const normalizedRole = typeof role === 'string' ? role.toLowerCase() : role;
    const result = await authService.loginWithRole(email, password, normalizedRole as 'user' | 'provider' | 'admin');
    sendSuccess(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
}

export async function sendVerificationOtp(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const mapped: Record<string, string[]> = {};
      for (const e of errors.array()) {
        const key = 'path' in e ? (e as { path: string }).path : 'field';
        if (!mapped[key]) mapped[key] = [];
        mapped[key].push(e.msg);
      }
      sendError(res, 'Validation failed', 400, mapped);
      return;
    }
    const { email } = req.body;
    await authService.sendVerificationOtp(email);
    sendSuccess(res, { email }, 'Verification code sent to your email');
  } catch (err) {
    next(err);
  }
}

export async function verifyEmail(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const mapped: Record<string, string[]> = {};
      for (const e of errors.array()) {
        const key = 'path' in e ? (e as { path: string }).path : 'field';
        if (!mapped[key]) mapped[key] = [];
        mapped[key].push(e.msg);
      }
      sendError(res, 'Validation failed', 400, mapped);
      return;
    }
    const { email, otp } = req.body;
    const user = await authService.verifyEmail(email, otp);
    sendSuccess(res, { user }, 'Email verified successfully');
  } catch (err) {
    next(err);
  }
}

export const authController = { register, login, loginWithRole, sendVerificationOtp, verifyEmail };
