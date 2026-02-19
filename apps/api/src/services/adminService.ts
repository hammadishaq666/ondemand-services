import { Op } from 'sequelize';
import type { WhereOptions } from 'sequelize';
import {
  User,
  Service,
  ServiceImage,
  Category,
  ProviderProfile,
  Booking,
} from '../models';
import type { UserRole } from '../types';

export interface AdminDashboardStats {
  totalUsers: number;
  totalProviders: number;
  totalServices: number;
  activeServices: number;
  totalBookings: number;
  pendingBookings: number;
}

export async function getDashboardStats(): Promise<AdminDashboardStats> {
  const [totalUsers, totalProviders, totalServices, activeServices, totalBookings, pendingBookings] =
    await Promise.all([
      User.count({ where: { role: 'user' } }),
      User.count({ where: { role: 'provider' } }),
      Service.count(),
      Service.count({ where: { isActive: true } }),
      Booking.count(),
      Booking.count({ where: { status: 'Pending' } }),
    ]);
  return {
    totalUsers,
    totalProviders,
    totalServices,
    activeServices,
    totalBookings,
    pendingBookings,
  };
}

export interface ListUsersOptions {
  role?: UserRole;
  search?: string;
  page?: number;
  limit?: number;
}

export async function listUsers(options: ListUsersOptions = {}) {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 20));
  const offset = (page - 1) * limit;
  const where: WhereOptions = {};
  if (options.role) where.role = options.role;
  const search = options.search?.trim();
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  }
  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: ['id', 'name', 'email', 'role', 'emailVerified', 'phone', 'profileImage', 'createdAt'],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  return {
    items: rows,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  };
}

export async function getUserById(id: number) {
  const user = await User.findByPk(id, {
    attributes: ['id', 'name', 'email', 'role', 'emailVerified', 'phone', 'profileImage', 'createdAt', 'updatedAt'],
    include: [
      {
        model: ProviderProfile,
        as: 'ProviderProfile',
        required: false,
        attributes: ['id', 'userId', 'bio', 'experienceYears', 'isVerified', 'rating', 'totalReviews'],
      },
    ],
  });
  return user;
}

export interface ListServicesOptions {
  categoryId?: number;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export async function listAllServices(options: ListServicesOptions = {}) {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 20));
  const offset = (page - 1) * limit;
  const where: WhereOptions = {};
  if (options.categoryId) where.categoryId = options.categoryId;
  if (options.isActive !== undefined) where.isActive = options.isActive;
  const search = options.search?.trim();
  if (search) {
    where.title = { [Op.like]: `%${search}%` };
  }
  const { count, rows } = await Service.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'Category', attributes: ['id', 'name', 'slug'] },
      { model: ProviderProfile, as: 'ProviderProfile', include: [{ model: User, as: 'User', attributes: ['id', 'name', 'email'] }], attributes: ['id', 'userId'] },
      { model: ServiceImage, as: 'ServiceImages', attributes: ['id', 'imageUrl'], limit: 1 },
    ],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  return {
    items: rows,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  };
}

export async function updateServiceByAdmin(serviceId: number, data: { isActive?: boolean }) {
  const service = await Service.findByPk(serviceId);
  if (!service) return null;
  if (data.isActive !== undefined) await service.update({ isActive: data.isActive });
  return service;
}

export async function deleteServiceByAdmin(serviceId: number): Promise<boolean> {
  const service = await Service.findByPk(serviceId);
  if (!service) return false;
  await service.destroy();
  return true;
}

export interface ListBookingsOptions {
  status?: string;
  page?: number;
  limit?: number;
}

export async function listAllBookings(options: ListBookingsOptions = {}) {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 20));
  const offset = (page - 1) * limit;
  const where: WhereOptions = {};
  if (options.status) where.status = options.status;
  const { count, rows } = await Booking.findAndCountAll({
    where,
    include: [
      { model: User, as: 'User', attributes: ['id', 'name', 'email'] },
      { model: Service, as: 'Service', attributes: ['id', 'title', 'price'], include: [{ model: Category, as: 'Category', attributes: ['name'] }] },
      { model: ProviderProfile, as: 'ProviderProfile', include: [{ model: User, as: 'User', attributes: ['id', 'name', 'email'] }], attributes: ['id', 'userId'] },
    ],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  return {
    items: rows,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  };
}
