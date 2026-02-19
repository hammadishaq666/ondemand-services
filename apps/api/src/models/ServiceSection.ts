import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ServiceSectionAttributes {
  id: number;
  providerId: number;
  title: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ServiceSectionCreationAttributes = Optional<
  ServiceSectionAttributes,
  'id' | 'description' | 'createdAt' | 'updatedAt'
>;

export class ServiceSection
  extends Model<ServiceSectionAttributes, ServiceSectionCreationAttributes>
  implements ServiceSectionAttributes
{
  declare id: number;
  declare providerId: number;
  declare title: string;
  declare description: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ServiceSection.init(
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
    title: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  { sequelize, tableName: 'service_sections', timestamps: true }
);
