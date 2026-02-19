import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type BookingStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid';

export interface BookingAttributes {
  id: number;
  userId: number;
  serviceId: number;
  providerId: number;
  bookingDate: string;
  bookingTime: string;
  status: BookingStatus;
  totalPrice: number;
  notes: string | null;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingCreationAttributes = Optional<
  BookingAttributes,
  'id' | 'status' | 'paymentStatus' | 'notes' | 'createdAt' | 'updatedAt'
>;

export class Booking
  extends Model<BookingAttributes, BookingCreationAttributes>
  implements BookingAttributes
{
  declare id: number;
  declare userId: number;
  declare serviceId: number;
  declare providerId: number;
  declare bookingDate: string;
  declare bookingTime: string;
  declare status: BookingStatus;
  declare totalPrice: number;
  declare notes: string | null;
  declare paymentStatus: PaymentStatus;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Booking.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    serviceId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'service_id',
      references: { model: 'services', key: 'id' },
      onDelete: 'RESTRICT',
    },
    providerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'provider_id',
      references: { model: 'provider_profiles', key: 'id' },
      onDelete: 'CASCADE',
    },
    bookingDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'booking_date' },
    bookingTime: { type: DataTypes.TIME, allowNull: false, field: 'booking_time' },
    status: {
      type: DataTypes.ENUM('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'),
      allowNull: false,
      defaultValue: 'Pending',
    },
    totalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false, field: 'total_price' },
    notes: { type: DataTypes.TEXT, allowNull: true },
    paymentStatus: {
      type: DataTypes.ENUM('Pending', 'Paid'),
      allowNull: false,
      defaultValue: 'Pending',
      field: 'payment_status',
    },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  {
    sequelize,
    tableName: 'bookings',
    timestamps: true,
    indexes: [
      { fields: ['provider_id', 'booking_date', 'booking_time'] },
      { fields: ['user_id'] },
    ],
  }
);
