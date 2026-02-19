import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ServiceAttributes {
  id: number;
  providerId: number;
  sectionId: number | null;
  categoryId: number;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ServiceCreationAttributes = Optional<
  ServiceAttributes,
  'id' | 'sectionId' | 'isActive' | 'createdAt' | 'updatedAt'
>;

export class Service
  extends Model<ServiceAttributes, ServiceCreationAttributes>
  implements ServiceAttributes
{
  declare id: number;
  declare providerId: number;
  declare sectionId: number | null;
  declare categoryId: number;
  declare title: string;
  declare description: string;
  declare price: number;
  declare durationMinutes: number;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Service.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    providerId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'provider_id',
      references: { model: 'provider_profiles', key: 'id' },
      onDelete: 'CASCADE',
    },
    sectionId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: 'section_id',
      references: { model: 'service_sections', key: 'id' },
      onDelete: 'SET NULL',
    },
    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'category_id',
      references: { model: 'categories', key: 'id' },
      onDelete: 'RESTRICT',
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    durationMinutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'duration_minutes' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  { sequelize, tableName: 'services', timestamps: true }
);
