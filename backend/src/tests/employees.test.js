const request = require('supertest');
const app = require('../server');

describe('Employee API', () => {
  let token;
  beforeAll(async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'rajesh.sharma@ems.com', password: 'admin123' });
    token = res.body.token;
  });
  test('GET /api/employees - should get all employees', async () => {
    const res = await request(app).get('/api/employees').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('employees');
  });
});
