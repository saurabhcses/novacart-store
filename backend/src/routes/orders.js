import express from 'express';
import { pool } from '../db.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const query = isAdmin
      ? `SELECT o.*, u.name AS customer_name, u.email AS customer_email
         FROM orders o JOIN users u ON u.id = o.user_id
         ORDER BY o.created_at DESC`
      : `SELECT o.* FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC`;

    const { rows } = await pool.query(query, isAdmin ? [] : [req.user.id]);
    return res.json({ orders: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { items, shipping_address, payment_method = 'Test Card' } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !shipping_address?.trim()) {
      return res.status(400).json({ error: 'Cart items and shipping address are required' });
    }

    await client.query('BEGIN');
    let totalAmount = 0;
    const resolvedItems = [];

    for (const item of items) {
      const { rows } = await client.query('SELECT id, price, stock, name FROM products WHERE id = $1 FOR UPDATE', [item.product_id]);
      const product = rows[0];
      if (!product) throw new Error(`Product #${item.product_id} not found`);
      const qty = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < qty) throw new Error(`Insufficient stock for ${product.name}`);

      totalAmount += product.price * qty;
      resolvedItems.push({ product_id: product.id, quantity: qty, unit_price: product.price });

      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [qty, product.id]);
    }

    const orderRes = await client.query(
      `INSERT INTO orders (user_id, total_amount, status, payment_method, shipping_address)
       VALUES ($1, $2, 'Pending', $3, $4)
       RETURNING *`,
      [req.user.id, totalAmount, payment_method, shipping_address.trim()]
    );
    const order = orderRes.rows[0];

    for (const ri of resolvedItems) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)',
        [order.id, ri.product_id, ri.quantity, ri.unit_price]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ order });
  } catch (err) {
    await client.query('ROLLBACK');
    return res.status(400).json({ error: err.message || 'Checkout failed' });
  } finally {
    client.release();
  }
});

router.patch('/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    const { rows } = await pool.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
    return res.json({ order: rows[0] });
  } catch (err) {
    return next(err);
  }
});

export default router;
