import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seed() {
  const schemaSql = await fs.readFile(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await pool.query(schemaSql);

  const adminHash = await bcrypt.hash('Admin@1234', 10);
  const customerHash = await bcrypt.hash('Customer@1234', 10);

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES
       ('Store Admin', 'admin@novacart.dev', $1, 'admin'),
       ('Demo Customer', 'customer@novacart.dev', $2, 'customer')
     ON CONFLICT (email) DO NOTHING`,
    [adminHash, customerHash]
  );

  const { rows: countRows } = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  if (countRows[0].count === 0) {
    await pool.query(`
      INSERT INTO products (name, description, category, price, stock, image_url) VALUES
      ('Studio Wireless Headphones', 'Active noise-canceling over-ear headphones with 40h battery life.', 'Audio', 199, 18, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'),
      ('Minimalist Mechanical Keyboard', 'Hot-swappable 75% aluminum mechanical keyboard with tactile switches.', 'Workspace', 149, 25, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600'),
      ('Smart Fitness Watch Pro', 'AMOLED display with heart-rate tracking, GPS, and 7-day battery.', 'Wearables', 229, 14, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'),
      ('USB-C 8-in-1 Hub', '4K HDMI, 100W PD charging, Gigabit Ethernet, and SD card reader.', 'Accessories', 59, 42, 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600'),
      ('Ergonomic Desk Lamp', 'Stepless dimming LED task lamp with warm/cool color temperature control.', 'Workspace', 79, 30, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600'),
      ('Portable Hi-Fi Speaker', 'Waterproof 360-degree wireless speaker with deep bass drivers.', 'Audio', 119, 22, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600')
    `);
  }

  console.log('NovaCart database seeded.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
