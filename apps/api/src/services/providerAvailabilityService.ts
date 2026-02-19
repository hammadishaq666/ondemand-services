import { ProviderAvailability } from '../models/ProviderAvailability';

export interface AvailabilitySlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable?: boolean;
}

export async function setAvailability(
  providerId: number,
  slots: AvailabilitySlot[]
): Promise<ProviderAvailability[]> {
  await ProviderAvailability.destroy({ where: { providerId } });
  if (slots.length === 0) return [];
  const created = await ProviderAvailability.bulkCreate(
    slots.map((s) => ({
      providerId,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime: s.endTime,
      isAvailable: s.isAvailable ?? true,
    }))
  );
  return ProviderAvailability.findAll({ where: { providerId }, order: [['dayOfWeek', 'ASC']] });
}

export async function getAvailability(providerId: number): Promise<ProviderAvailability[]> {
  return ProviderAvailability.findAll({
    where: { providerId },
    order: [['dayOfWeek', 'ASC']],
  });
}
