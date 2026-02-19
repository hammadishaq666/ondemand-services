/**
 * Seed default categories so providers can create services.
 * Run: node database/seed-categories.js (from apps/api, with .env loaded)
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const categories = [
  { name: 'Cleaning', slug: 'cleaning', description: 'Home and office cleaning' },
  { name: 'Plumbing', slug: 'plumbing', description: 'Plumbing and repairs' },
  { name: 'Electrical', slug: 'electrical', description: 'Electrical services' },
  { name: 'AC & Appliance', slug: 'ac-appliance', description: 'AC and appliance repair' },
  { name: 'Painting', slug: 'painting', description: 'Painting and coating' },
  { name: 'Pest Control', slug: 'pest-control', description: 'Pest control services' },
  { name: 'Moving', slug: 'moving', description: 'Moving and relocation' },
  { name: 'Other', slug: 'other', description: 'Other services' },
];

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'myapp',
    port: parseInt(process.env.DB_PORT || '3306', 10),
  });
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  for (const c of categories) {
    await conn.execute(
      `INSERT IGNORE INTO categories (name, slug, description, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?)`,
      [c.name, c.slug, c.description || null, now, now]
    );
  }
  console.log('Categories seeded.');
  await conn.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
