import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db.js';

function testApp() {
  return createApp(createDatabase(':memory:'));
}

async function authenticatedApp() {
  const app = testApp();
  const login = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'demo1234' });
  return { app, token: login.body.token };
}

describe('Production Orders API', () => {
  test('requires authentication for order endpoints', async () => {
    const app = testApp();
    const response = await request(app).get('/api/orders');
    expect(response.status).toBe(401);
  });

  test('creates a valid production order with priority score', async () => {
    const { app, token } = await authenticatedApp();
    const response = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ productName: 'Industrial Pump', quantity: 25, dueDate: '2026-12-20' });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ productName: 'Industrial Pump', quantity: 25, status: 'Pending' });
    expect(response.body.data.priorityScore).toBeGreaterThanOrEqual(0);
    expect(response.body.data.priorityScore).toBeLessThanOrEqual(100);
  });

  test('rejects a non-positive quantity', async () => {
    const { app, token } = await authenticatedApp();
    const response = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ productName: 'Valve', quantity: 0, dueDate: '2026-12-20' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toContain('Quantity must be a positive integer');
  });

  test('rejects an impossible due date', async () => {
    const { app, token } = await authenticatedApp();
    const response = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ productName: 'Valve', quantity: 5, dueDate: '2026-02-30' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toContain('Due date must be a valid date');
  });

  test('updates an existing order status', async () => {
    const { app, token } = await authenticatedApp();
    const auth = { Authorization: `Bearer ${token}` };
    const created = await request(app).post('/api/orders').set(auth).send({
      productName: 'Sensor', quantity: 10, dueDate: '2026-12-30'
    });
    const response = await request(app).patch(`/api/orders/${created.body.data.id}`).set(auth).send({ status: 'Completed' });
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('Completed');
  });

  test('can reopen a completed order', async () => {
    const { app, token } = await authenticatedApp();
    const auth = { Authorization: `Bearer ${token}` };
    const created = await request(app).post('/api/orders').set(auth).send({
      productName: 'Motor', quantity: 5, dueDate: '2026-12-31'
    });
    await request(app).patch(`/api/orders/${created.body.data.id}`).set(auth).send({ status: 'Completed' });
    const response = await request(app).patch(`/api/orders/${created.body.data.id}`).set(auth).send({ status: 'Pending' });
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('Pending');
  });
});
