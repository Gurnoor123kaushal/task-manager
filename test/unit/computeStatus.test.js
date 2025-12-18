import { computeStatus } from '../../models/tasks.js';

describe('Unit Testing: computeStatus()', () => {

  test('No deadline', () => {
    const task = {};
    const result = computeStatus(task);
    expect(result.status).toBe('No Deadline');
  });

  test('Overdue task', () => {
    const task = { deadline: new Date(Date.now() - 86400000) };
    const result = computeStatus(task);
    expect(result.status).toBe('Overdue');
  });

  test('Upcoming task', () => {
    const task = { deadline: new Date(Date.now() + 86400000) };
    const result = computeStatus(task);
    expect(result.status).toBe('Upcoming');
  });

});
