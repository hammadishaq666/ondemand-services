import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ProviderProfileAttributes {
  id: number;
  userId: number;
  bio: string | null;
  experienceYears: number | null;
  profileImage: string | null;
  isVerified: boolean;
  rating: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

export type ProviderProfileCreationAttributes = Optional<
  ProviderProfileAttributes,
  'id' | 'bio' | 'experienceYears' | 'profileImage' | 'isVerified' | 'rating' | 'totalReviews' | 'createdAt' | 'updatedAt'
>;

export class ProviderProfile
  extends Model<ProviderProfileAttributes, ProviderProfileCreationAttributes>
  implements ProviderProfileAttributes
{
  declare id: number;
  declare userId: number;
  declare bio: string | null;
  declare experienceYears: number | null;
  declare profileImage: string | null;
  declare isVerified: boolean;
  declare rating: number;
  declare totalReviews: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ProviderProfile.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    bio: { type: DataTypes.TEXT, allowNull: true },
    experienceYears: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'experience_years' },
    profileImage: { type: DataTypes.STRING(500), allowNull: true, field: 'profile_image' },
    isVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_verified' },
    rating: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 0 },
    totalReviews: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'total_reviews' },
    createdAt: { type: DataTypes.DATE, allowNull: false, field: 'createdAt' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updatedAt' },
  },
  { sequelize, tableName: 'provider_profiles', timestamps: true }
);
