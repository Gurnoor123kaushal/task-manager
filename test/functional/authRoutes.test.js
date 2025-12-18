process.env.NODE_ENV = 'test';

import request from 'supertest';
import app from '../../apiServer.js';

describe('Auth Routes (Functional)', () => {
  test('Login route exists (no server crash)', async () => {
    const res = await request(app).get('/login');
    expect(res.statusCode).not.toBe(500);
  });
});
