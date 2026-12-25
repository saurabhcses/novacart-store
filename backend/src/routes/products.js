import express from 'express';
import { pool } from '../db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').toString().trim();
    const category = (req.query.category || 'All').toString();
    const sort = req.query.sort === 'price_asc' ? 'price ASC' : req.query.sort === 'price_desc' ? 'price DESC' : 'id ASC';

    const conditions = [];
    const params = [];
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }
    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(`SELECT * FROM products ${where} ORDER BY ${sort}`, params);
    return res.json({ products: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { name, description, category, price, stock, image_url } = req.body;
    if (!name?.trim() || !category?.trim()) {
      return res.status(400).json({ error: 'Product name and category are required' });
    }
    const { rows } = await pool.query(
      `INSERT INTO products (name, description, category, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        name.trim(),
        (description || '').trim(),
        category.trim(),
        Math.max(0, Number(price) || 0),
        Math.max(0, Number(stock) || 0),
        image_url?.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
      ]
    );
    return res.status(201).json({ product: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Product not found' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
