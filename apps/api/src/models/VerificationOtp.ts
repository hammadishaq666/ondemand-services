import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface VerificationOtpAttributes {
  id: number;
  email: string;
  otp: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type VerificationOtpCreationAttributes = Optional<
  VerificationOtpAttributes,
  'id' | 'createdAt' | 'updatedAt'
>;

export class VerificationOtp
  extends Model<VerificationOtpAttributes, VerificationOtpCreationAttributes>
  implements VerificationOtpAttributes
{
  declare id: number;
  declare email: string;
  declare otp: string;
  declare expiresAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

VerificationOtp.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    otp: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'createdAt',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'updatedAt',
    },
  },
  {
    sequelize,
    tableName: 'verification_otps',
    timestamps: true,
    underscored: false,
    indexes: [{ fields: ['email'] }, { fields: ['expiresAt'] }],
  }
);
