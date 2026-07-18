const request = require('supertest');
const app = require('../server');

describe('Auth API', () => {
  test('POST /api/auth/login - should login with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'rajesh.sharma@ems.com', password: 'admin123' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
  test('POST /api/auth/login - should fail with invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'wrong@ems.com', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });
});
