// worker.js
import dotenv from 'dotenv';
dotenv.config();
import { taskQueue } from './queue/queue.js';
import redis from './cache/redisClient.js';

console.log('Worker started — waiting for jobs...');

async function publish(type, data) {
  try {
    await redis.publish('tasks:events', JSON.stringify({ type, data }));
    console.log('Published event:', type);
  } catch (err) {
    console.error('Publish error', err);
  }
}

taskQueue.process('task-created', async (job) => {
  // simulate light work (e.g., file processing)
  await new Promise(r => setTimeout(r, 200));
  await publish('task-created', job.data);
});

taskQueue.process('task-updated', async (job) => {
  await publish('task-updated', job.data);
});

taskQueue.process('task-deleted', async (job) => {
  await publish('task-deleted', job.data);
});

taskQueue.on('failed', (job, err) => {
  console.error('Job failed', job.id, err);
});
