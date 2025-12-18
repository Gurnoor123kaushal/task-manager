// cache/redisClient.js
import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

const redis = new Redis(process.env.REDIS_URL);
redis.on('connect', () => console.log('Connected to Redis'));
redis.on('error', (e) => console.error('Redis error', e));

export default redis;
