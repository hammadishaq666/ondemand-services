import bcrypt from 'bcrypt';
import { User } from '../models/User';

const SALT_ROUNDS = 10;

export function toSafeUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
    phone: user.phone,
    profileImage: user.profileImage,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function getProfile(userId: number) {
  const user = await User.findByPk(userId);
  if (!user) return null;
  return toSafeUser(user);
}

export async function updateProfile(
  userId: number,
  data: Partial<{
    name: string;
    email: string;
    phone: string;
    profileImage: string;
    password: string;
  }>
) {
  const user = await User.findByPk(userId);
  if (!user) return null;
  const updates: Partial<{
    name: string;
    email: string;
    phone: string | null;
    profileImage: string | null;
    password: string;
  }> = {};
  if (data.name !== undefined) updates.name = data.name;
  if (data.email !== undefined) updates.email = data.email.toLowerCase();
  if (data.phone !== undefined) updates.phone = data.phone?.trim() ?? null;
  if (data.profileImage !== undefined) updates.profileImage = data.profileImage?.trim() ?? null;
  if (data.password !== undefined && data.password.trim()) {
    updates.password = await bcrypt.hash(data.password.trim(), SALT_ROUNDS);
  }
  await user.update(updates);
  return toSafeUser(user);
}
