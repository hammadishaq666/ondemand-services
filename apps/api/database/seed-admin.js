/**
 * Create the first admin user. Admins cannot register via signup.
 * Run once from apps/api: node database/seed-admin.js
 * Set ADMIN_EMAIL and ADMIN_PASSWORD in .env, or pass as env when running:
 *   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=YourSecurePassword node database/seed-admin.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@ondemand.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const name = process.env.ADMIN_NAME || 'Admin';

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env (or env) and run again.');
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'myapp',
    port: parseInt(process.env.DB_PORT || '3306', 10),
  });

  try {
    const [rows] = await conn.execute(
      'SELECT id FROM users WHERE email = ? AND role = ?',
      [email, 'admin']
    );
    if (rows.length > 0) {
      console.log('Admin user already exists for', email);
      return;
    }
    await conn.execute(
      `INSERT INTO users (name, email, password, role, emailVerified, phone, profile_image, createdAt, updatedAt)
       VALUES (?, ?, ?, 'admin', 1, NULL, NULL, ?, ?)`,
      [name, email, hashedPassword, now, now]
    );
    console.log('Admin user created:', email);
    console.log('Log in with this email and password; change password after first login if needed.');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
