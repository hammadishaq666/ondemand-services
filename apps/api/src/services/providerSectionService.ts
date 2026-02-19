import { ServiceSection } from '../models/ServiceSection';

export async function createSection(providerId: number, data: { title: string; description?: string }) {
  return ServiceSection.create({
    providerId,
    title: data.title,
    description: data.description ?? null,
  });
}

export async function getMySections(providerId: number) {
  return ServiceSection.findAll({
    where: { providerId },
    order: [['title', 'ASC']],
  });
}

export async function updateSection(
  sectionId: number,
  providerId: number,
  data: Partial<{ title: string; description: string }>
) {
  const section = await ServiceSection.findOne({ where: { id: sectionId, providerId } });
  if (!section) return null;
  await section.update(data);
  return section;
}

export async function deleteSection(sectionId: number, providerId: number): Promise<boolean> {
  const deleted = await ServiceSection.destroy({ where: { id: sectionId, providerId } });
  return deleted > 0;
}
