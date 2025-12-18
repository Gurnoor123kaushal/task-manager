// apiServer.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import session from 'express-session';
import RedisStore from 'connect-redis';              // <- import the class
import { createClient as createNodeRedisClient } from 'redis';
import redisClient from './cache/redisClient.js';   // ioredis (used elsewhere)
import logger from './middleware/logger.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

async function main() {
  // connect to MongoDB
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }

  app.use(logger);
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // Create a dedicated node-redis client for express-session / connect-redis
  const nodeRedisClient = createNodeRedisClient({ url: process.env.REDIS_URL });
  nodeRedisClient.on('error', (err) => console.error('node-redis client error', err));

  try {
    await nodeRedisClient.connect();
    console.log('Connected node-redis client for session store');
  } catch (err) {
    console.error('Failed to connect node-redis client:', err);
    process.exit(1);
  }

  // NEW connect-redis v7 usage: RedisStore is a class — instantiate it with `new`
  const store = new RedisStore({ client: nodeRedisClient });

  app.use(session({
    store,
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
  }));

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  // routes
  app.use('/', authRoutes);
  app.use('/', taskRoutes);

  app.use(errorHandler);

  app.listen(PORT, () => console.log(`API server running at http://localhost:${PORT}`));
}

main().catch(err => {
  console.error('Failed to start server', err);
  process.exit(1);
});
