import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { VerificationOtp } from '../models/VerificationOtp';
import { UserPayload, UserRole } from '../types';
import * as emailService from './emailService';

const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const OTP_EXPIRY_MINUTES = 10;
const OTP_LENGTH = 6;

function toUserPayload(user: User): UserPayload {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    emailVerified: user.emailVerified,
  };
}

function generateOtp(): string {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < OTP_LENGTH; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: UserRole = 'user'
): Promise<User> {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({
    where: { email: normalizedEmail, role },
  });
  if (existing) {
    const error = new Error(`An account with this email already exists for the ${role} role.`);
    (error as Error & { statusCode?: number }).statusCode = 409;
    throw error;
  }
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role,
  });
  return user;
}

const INVALID_CREDENTIALS_MSG = 'Invalid email or password';

/** Find all active accounts for an email (for multi-role login). */
export async function findAccountsByEmail(email: string): Promise<User[]> {
  const normalizedEmail = email.toLowerCase().trim();
  return User.findAll({
    where: { email: normalizedEmail },
    order: [['role', 'ASC']],
  });
}

/**
 * Login: if one account → return token; if multiple → return roles for selection.
 * Always uses same error message for invalid credentials (security).
 */
export async function login(
  email: string,
  password: string
): Promise<
  | { token: string; user: UserPayload }
  | { requiresRoleSelection: true; roles: UserRole[] }
> {
  const accounts = await findAccountsByEmail(email);
  if (accounts.length === 0) {
    const error = new Error(INVALID_CREDENTIALS_MSG);
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }
  if (accounts.length === 1) {
    const user = accounts[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error(INVALID_CREDENTIALS_MSG);
      (error as Error & { statusCode?: number }).statusCode = 401;
      throw error;
    }
    return signTokenAndPayload(user);
  }
  // Multiple accounts: verify password against any one to confirm identity, but do not issue token yet
  let anyMatch = false;
  for (const u of accounts) {
    if (await bcrypt.compare(password, u.password)) {
      anyMatch = true;
      break;
    }
  }
  if (!anyMatch) {
    const error = new Error(INVALID_CREDENTIALS_MSG);
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }
  const roles = accounts.map((a) => a.role);
  return {
    requiresRoleSelection: true,
    roles: [...new Set(roles)] as UserRole[],
  };
}

/**
 * Login with selected role. Requires password again (do not trust client).
 */
export async function loginWithRole(
  email: string,
  password: string,
  role: UserRole
): Promise<{ token: string; user: UserPayload }> {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({
    where: { email: normalizedEmail, role },
  });
  if (!user) {
    const error = new Error(INVALID_CREDENTIALS_MSG);
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error(INVALID_CREDENTIALS_MSG);
    (error as Error & { statusCode?: number }).statusCode = 401;
    throw error;
  }
  return signTokenAndPayload(user);
}

function signTokenAndPayload(user: User): { token: string; user: UserPayload } {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const payload = toUserPayload(user);
  const token = jwt.sign(
    payload as object,
    secret,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );
  return { token, user: payload };
}

export function verifyToken(token: string): UserPayload {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const decoded = jwt.verify(token, secret) as UserPayload & { iat?: number; exp?: number };
  return {
    id: decoded.id,
    email: decoded.email,
    name: decoded.name,
    role: decoded.role,
    emailVerified: decoded.emailVerified,
  };
}

export async function sendVerificationOtp(email: string): Promise<void> {
  const normalizedEmail = email.toLowerCase().trim();
  const accounts = await User.findAll({ where: { email: normalizedEmail } });
  if (accounts.length === 0) {
    const error = new Error('No account found with this email');
    (error as Error & { statusCode?: number }).statusCode = 404;
    throw error;
  }
  const hasUnverified = accounts.some((u) => !u.emailVerified);
  if (!hasUnverified) {
    const error = new Error('Email is already verified');
    (error as Error & { statusCode?: number }).statusCode = 400;
    throw error;
  }
  await VerificationOtp.destroy({ where: { email: normalizedEmail } });
  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  await VerificationOtp.create({ email: normalizedEmail, otp, expiresAt });
  await emailService.sendVerificationOtp(normalizedEmail, otp);
}

export async function verifyEmail(email: string, otp: string): Promise<UserPayload> {
  const normalizedEmail = email.toLowerCase().trim();
  const record = await VerificationOtp.findOne({
    where: { email: normalizedEmail },
    order: [['createdAt', 'DESC']],
  });
  if (!record) {
    const error = new Error('Invalid or expired verification code');
    (error as Error & { statusCode?: number }).statusCode = 400;
    throw error;
  }
  if (new Date() > record.expiresAt) {
    await record.destroy();
    const error = new Error('Verification code has expired');
    (error as Error & { statusCode?: number }).statusCode = 400;
    throw error;
  }
  if (record.otp !== otp.trim()) {
    const error = new Error('Invalid verification code');
    (error as Error & { statusCode?: number }).statusCode = 400;
    throw error;
  }
  const accounts = await User.findAll({ where: { email: normalizedEmail } });
  const unverified = accounts.find((u) => !u.emailVerified);
  const user = unverified ?? accounts[0];
  if (!user) {
    const error = new Error('User not found');
    (error as Error & { statusCode?: number }).statusCode = 404;
    throw error;
  }
  await user.update({ emailVerified: true });
  await VerificationOtp.destroy({ where: { email: normalizedEmail } });
  return toUserPayload(user);
}
