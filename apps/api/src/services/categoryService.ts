import { Category } from '../models/Category';

const DEFAULT_CATEGORIES = [
  { name: 'Cleaning', slug: 'cleaning', description: 'Home and office cleaning' },
  { name: 'Plumbing', slug: 'plumbing', description: 'Plumbing and repairs' },
  { name: 'Electrical', slug: 'electrical', description: 'Electrical services' },
  { name: 'AC & Appliance', slug: 'ac-appliance', description: 'AC and appliance repair' },
  { name: 'Painting', slug: 'painting', description: 'Painting and coating' },
  { name: 'Pest Control', slug: 'pest-control', description: 'Pest control services' },
  { name: 'Moving', slug: 'moving', description: 'Moving and relocation' },
  { name: 'Other', slug: 'other', description: 'Other services' },
];

export async function listCategories() {
  const existing = await Category.findAll({ order: [['name', 'ASC']], attributes: ['id', 'name', 'slug', 'description'] });
  if (existing.length === 0) {
    await Category.bulkCreate(DEFAULT_CATEGORIES);
    return Category.findAll({ order: [['name', 'ASC']], attributes: ['id', 'name', 'slug', 'description'] });
  }
  return existing;
}
