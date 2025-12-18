// queue/queue.js
import Queue from 'bull';
import dotenv from 'dotenv';
dotenv.config();

export const taskQueue = new Queue(process.env.QUEUE_NAME || 'task-queue', {
  connection: { url: process.env.REDIS_URL }
});
