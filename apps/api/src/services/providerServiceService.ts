import { Service, ServiceImage, ServiceSection, Category } from '../models';
import type { ServiceCreationAttributes } from '../models/Service';

export async function createService(
  providerId: number,
  data: {
    title: string;
    description: string;
    price: number;
    durationMinutes: number;
    categoryId: number;
    sectionId?: number | null;
    imageUrls?: string[];
  }
) {
  const service = await Service.create({
    providerId,
    title: data.title,
    description: data.description,
    price: data.price,
    durationMinutes: data.durationMinutes,
    categoryId: data.categoryId,
    sectionId: data.sectionId ?? null,
  } as ServiceCreationAttributes);
  if (data.imageUrls?.length) {
    await ServiceImage.bulkCreate(
      data.imageUrls.map((imageUrl) => ({ serviceId: service.id, imageUrl }))
    );
  }
  return reloadServiceWithAssociations(service.id);
}

export async function updateService(
  serviceId: number,
  providerId: number,
  data: Partial<{
    title: string;
    description: string;
    price: number;
    durationMinutes: number;
    categoryId: number;
    sectionId: number | null;
    isActive: boolean;
    imageUrls: string[];
  }>
) {
  const service = await Service.findOne({ where: { id: serviceId, providerId } });
  if (!service) return null;
  const updatePayload: Partial<{
    title: string;
    description: string;
    price: number;
    durationMinutes: number;
    categoryId: number;
    sectionId: number | null;
    isActive: boolean;
  }> = {};
  if (data.title !== undefined) updatePayload.title = data.title;
  if (data.description !== undefined) updatePayload.description = data.description;
  if (data.price !== undefined) updatePayload.price = data.price;
  if (data.durationMinutes !== undefined) updatePayload.durationMinutes = data.durationMinutes;
  if (data.categoryId !== undefined) updatePayload.categoryId = data.categoryId;
  if (data.sectionId !== undefined) updatePayload.sectionId = data.sectionId;
  if (data.isActive !== undefined) updatePayload.isActive = data.isActive;
  await service.update(updatePayload);
  if (data.imageUrls !== undefined) {
    await ServiceImage.destroy({ where: { serviceId } });
    if (data.imageUrls.length) {
      await ServiceImage.bulkCreate(
        data.imageUrls.map((imageUrl) => ({ serviceId, imageUrl }))
      );
    }
  }
  return reloadServiceWithAssociations(service.id);
}

export async function deleteService(serviceId: number, providerId: number): Promise<boolean> {
  const deleted = await Service.destroy({ where: { id: serviceId, providerId } });
  return deleted > 0;
}

export async function getMyServices(providerId: number) {
  return Service.findAll({
    where: { providerId },
    include: [
      { model: ServiceImage, as: 'ServiceImages', attributes: ['id', 'imageUrl'] },
      { model: Category, as: 'Category', attributes: ['id', 'name', 'slug'] },
      { model: ServiceSection, as: 'ServiceSection', attributes: ['id', 'title'], required: false },
    ],
    order: [['createdAt', 'DESC']],
  });
}

async function reloadServiceWithAssociations(serviceId: number) {
  return Service.findByPk(serviceId, {
    include: [
      { model: ServiceImage, as: 'ServiceImages', attributes: ['id', 'imageUrl'] },
      { model: Category, as: 'Category', attributes: ['id', 'name', 'slug'] },
      { model: ServiceSection, as: 'ServiceSection', attributes: ['id', 'title'], required: false },
  ],
  });
}
