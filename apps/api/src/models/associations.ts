import { User } from './User';
import { ProviderProfile } from './ProviderProfile';
import { Category } from './Category';
import { ServiceSection } from './ServiceSection';
import { Service } from './Service';
import { ServiceImage } from './ServiceImage';
import { ProviderAvailability } from './ProviderAvailability';
import { Booking } from './Booking';

export function setupAssociations(): void {
  User.hasOne(ProviderProfile, { foreignKey: 'userId' });
  ProviderProfile.belongsTo(User, { foreignKey: 'userId' });

  ProviderProfile.hasMany(ServiceSection, { foreignKey: 'providerId' });
  ServiceSection.belongsTo(ProviderProfile, { foreignKey: 'providerId' });

  ProviderProfile.hasMany(Service, { foreignKey: 'providerId' });
  Service.belongsTo(ProviderProfile, { foreignKey: 'providerId' });

  Category.hasMany(Service, { foreignKey: 'categoryId' });
  Service.belongsTo(Category, { foreignKey: 'categoryId' });

  ServiceSection.hasMany(Service, { foreignKey: 'sectionId' });
  Service.belongsTo(ServiceSection, { foreignKey: 'sectionId' });

  Service.hasMany(ServiceImage, { foreignKey: 'serviceId' });
  ServiceImage.belongsTo(Service, { foreignKey: 'serviceId' });

  ProviderProfile.hasMany(ProviderAvailability, { foreignKey: 'providerId' });
  ProviderAvailability.belongsTo(ProviderProfile, { foreignKey: 'providerId' });

  User.hasMany(Booking, { foreignKey: 'userId' });
  Booking.belongsTo(User, { foreignKey: 'userId' });

  Service.hasMany(Booking, { foreignKey: 'serviceId' });
  Booking.belongsTo(Service, { foreignKey: 'serviceId' });

  ProviderProfile.hasMany(Booking, { foreignKey: 'providerId' });
  Booking.belongsTo(ProviderProfile, { foreignKey: 'providerId' });
}
