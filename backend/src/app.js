import express from 'express';
import cors from 'cors';
import { createDatabase } from './db.js';
import { validateCreateOrder, validateStatus } from './orders.js';
import { authenticate, createToken } from './auth.js';

export function calculatePriorityScore(order, referenceDate = new Date()) {
  const dueTime = Date.parse(`${order.dueDate}T00:00:00Z`);
  const daysUntilDue = Number.isNaN(dueTime)
    ? 365
    : Math.ceil((dueTime - referenceDate.getTime()) / 86400000);
  const urgency = daysUntilDue < 0 ? 100 : Math.max(0, 100 - Math.max(daysUntilDue, 0) * 5);
  const quantity = Math.min(100, Math.max(0, order.quantity) * 2);
  return Math.round(urgency * 0.65 + quantity * 0.35);
}

export function createApp(db = createDatabase()) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.post('/api/auth/login', (req, res) => {
    const username = process.env.DEMO_USERNAME || 'admin';
    const password = process.env.DEMO_PASSWORD || 'demo1234';
    if (req.body.username !== username || req.body.password !== password) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    res.json({ token: createToken(username), user: { username, role: 'manager' } });
  });

  app.use('/api/orders', authenticate);

  const ORDER_SELECT = `
    SELECT id, product_name AS productName, quantity, status, due_date AS dueDate,
           created_at AS createdAt, updated_at AS updatedAt
    FROM production_orders
  `;

  function formatOrder(order) {
    return { ...order, priorityScore: calculatePriorityScore(order) };
  }

  app.get('/api/orders', (req, res) => {
    const orders = db.prepare(`
      ${ORDER_SELECT} ORDER BY due_date ASC, id ASC
    `).all();
    res.json({ data: orders.map(formatOrder) });
  });

  app.post('/api/orders', (req, res) => {
    const validation = validateCreateOrder(req.body);
    if (validation.errors) return res.status(400).json({ message: 'Invalid order', errors: validation.errors });

    const { productName, quantity, dueDate } = validation.value;
    const result = db.prepare(`
      INSERT INTO production_orders (product_name, quantity, status, due_date)
      VALUES (?, ?, 'Pending', ?)
    `).run(productName, quantity, dueDate);
    const order = db.prepare(`
      ${ORDER_SELECT} WHERE id = ?
    `).get(result.lastInsertRowid);
    res.status(201).json({ data: formatOrder(order) });
  });

  app.patch('/api/orders/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'Invalid order ID' });
    const validation = validateStatus(req.body.status);
    if (validation.errors) return res.status(400).json({ message: 'Invalid status', errors: validation.errors });

    const existing = db.prepare('SELECT id FROM production_orders WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    db.prepare(`UPDATE production_orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(validation.value, id);
    const order = db.prepare(`
      ${ORDER_SELECT} WHERE id = ?
    `).get(id);
    res.json({ data: formatOrder(order) });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
