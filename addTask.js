// addTask.js - small helper to add a task from CLI
import { createTask } from './models/tasks.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    const title = process.argv[2];
    const deadline = process.argv[3] || null;
    if (!title) {
      console.log('Usage: node addTask.js "Task title" "optional-deadline(YYYY-MM-DDTHH:MM)"');
      process.exit(1);
    }
    const task = await createTask(title, deadline);
    console.log('Task added:', task);
    mongoose.connection.close();
  })
  .catch(err => console.error(err));
