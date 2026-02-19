import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ProviderAvailabilityAttributes {
  id: number;
  providerId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ProviderAvailabilityCreationAttributes = Optional<
  ProviderAvailabilityAttributes,
  'id' | 'isAvailable' | 'createdAt' | 'updatedAt'
>;

export class ProviderAvailability
  extends Model<ProviderAvailabilityAttributes, ProviderAvailabilityCreationAttributes>
  implements ProviderAvailabilityAttributes
{
  declare id: number;
  declare providerId: number;
  declare dayOfWeek: number;
  declare startTime: string;
  declare endTime: string;
  declare isAvailable: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ProviderAvailability.init(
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
    dayOfWeek: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, field: 'day_of_week' },
    startTime: { type: DataTypes.TIME, allowNull: false, field: 'start_time' },
    endTime: { type: DataTypes.TIME, allowNull: false, field: 'end_time' },
    isAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_available' },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  {
    sequelize,
    tableName: 'provider_availability',
    timestamps: true,
    indexes: [
      { unique: true, fields: ['provider_id', 'day_of_week'] },
    ],
  }
);
