process.env.NODE_ENV = 'test';

import request from 'supertest';
import app from '../../apiServer.js';

describe('Task Routes (Integration)', () => {
  test('Unauthenticated user is redirected when creating task', async () => {
    const res = await request(app)
      .post('/tasks')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .send('title=Integration Task');

    expect(res.statusCode).toBe(302);
  });
});
