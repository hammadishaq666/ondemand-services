import { sequelize } from '../config/database';
import { User } from './User';
import { VerificationOtp } from './VerificationOtp';
import { Category } from './Category';
import { ProviderProfile } from './ProviderProfile';
import { ServiceSection } from './ServiceSection';
import { Service } from './Service';
import { ServiceImage } from './ServiceImage';
import { ProviderAvailability } from './ProviderAvailability';
import { Booking } from './Booking';
import { setupAssociations } from './associations';

setupAssociations();

export {
  sequelize,
  User,
  VerificationOtp,
  Category,
  ProviderProfile,
  ServiceSection,
  Service,
  ServiceImage,
  ProviderAvailability,
  Booking,
};

export async function syncModels(): Promise<void> {
  // Use alter: false to avoid ER_TOO_MANY_KEYS when adding indexes (e.g. unique on users.email).
  // If the users table has hit MySQL's 64-key limit, run: SHOW INDEX FROM users; then drop duplicate indexes and add unique on email manually if needed.
  await sequelize.sync({ alter: false });
}
