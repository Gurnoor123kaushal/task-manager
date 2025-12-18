// websocketServer.js
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import redis from './cache/redisClient.js';

dotenv.config();
const WS_PORT = process.env.WS_PORT || 4000;

const server = http.createServer();
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('WS client connected:', socket.id);
});

// Create a duplicate Redis client for subscription
const sub = redis.duplicate();

async function start() {
  try {
    // ioredis duplicate may be in different states; only call connect() if it's not already connecting/ready
    if (!sub.status || (sub.status !== 'ready' && sub.status !== 'connecting')) {
      await sub.connect();
    } else if (sub.status === 'connecting') {
      // wait until ready
      await new Promise((resolve, reject) => {
        const onReady = () => { cleanup(); resolve(); };
        const onError = (err) => { cleanup(); reject(err); };
        function cleanup() {
          sub.removeListener('ready', onReady);
          sub.removeListener('error', onError);
        }
        sub.once('ready', onReady);
        sub.once('error', onError);
      });
    }
    // now subscribe
    await sub.subscribe('tasks:events', (message) => {
      try {
        const payload = JSON.parse(message);
        io.emit('task-event', payload);
      } catch (err) {
        console.error('Invalid pubsub message', err);
      }
    });

    server.listen(WS_PORT, () => console.log(`WebSocket server listening on ${WS_PORT}`));
  } catch (err) {
    console.error('Redis subscribe error', err);
  }
}

start();
