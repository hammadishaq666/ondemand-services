import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ServiceImageAttributes {
  id: number;
  serviceId: number;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ServiceImageCreationAttributes = Optional<
  ServiceImageAttributes,
  'id' | 'createdAt' | 'updatedAt'
>;

export class ServiceImage
  extends Model<ServiceImageAttributes, ServiceImageCreationAttributes>
  implements ServiceImageAttributes
{
  declare id: number;
  declare serviceId: number;
  declare imageUrl: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ServiceImage.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    serviceId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: 'service_id',
      references: { model: 'services', key: 'id' },
      onDelete: 'CASCADE',
    },
    imageUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'image_url' },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  { sequelize, tableName: 'service_images', timestamps: true }
);
