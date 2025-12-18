// routes/taskRoutes.js
import express from 'express';
import path from 'path';
import { getTasks, createTask, updateTask, deleteTask, computeStatus } from '../models/tasks.js';
import { ensureAuth } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import redis from '../cache/redisClient.js';
import { taskQueue } from '../queue/queue.js';

const router = express.Router();

router.get('/', (req, res) => res.redirect('/tasks'));

router.get('/tasks', ensureAuth, async (req, res, next) => {
  try {
    const cacheKey = 'tasks:list';
    const cached = await redis.get(cacheKey);
    let tasks;
    if (cached) tasks = JSON.parse(cached);
    else {
      tasks = await getTasks();
      tasks = tasks.map(t => ({ ...t, ...computeStatus(t) }));
      await redis.set(cacheKey, JSON.stringify(tasks), 'EX', 5); // cache 5 seconds
    }
    res.render('index', { tasks });
  } catch (err) { next(err); }
});

// create with optional filefield name: taskfile
router.post('/tasks', ensureAuth, upload.single('taskfile'), async (req, res, next) => {
  try {
    const { title, deadline } = req.body;
    if (!title) return res.status(400).send('Title required');
    let fileUrl = null, fileName = null;
    if (req.file) {
      fileUrl = path.join('/uploads', req.file.filename);
      fileName = req.file.originalname;
    }
    const task = await createTask(title, deadline || null, fileUrl, fileName);
    await redis.del('tasks:list');
    await taskQueue.add('task-created', { taskId: task._id, title: task.title, fileUrl: task.fileUrl });
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

router.post('/tasks/:id/update', ensureAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, completed, deadline } = req.body;
    const updated = await updateTask(id, { title, completed: completed === 'on', deadline: deadline || null });
    await redis.del('tasks:list');
    await taskQueue.add('task-updated', { taskId: updated._id, title: updated.title });
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

router.post('/tasks/:id/delete', ensureAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteTask(id);
    await redis.del('tasks:list');
    await taskQueue.add('task-deleted', { taskId: id });
    res.redirect('/tasks');
  } catch (err) { next(err); }
});

export default router;
