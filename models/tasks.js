// models/tasks.js
import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
  deadline: { type: Date, default: null },
  fileUrl: { type: String, default: null },
  fileName: { type: String, default: null }
}, { timestamps: true });

export const Task = mongoose.model('Task', taskSchema);

export async function getTasks() {
  return await Task.find().sort({ createdAt: -1 }).lean();
}

export async function createTask(title, deadline=null, fileUrl=null, fileName=null) {
  const t = new Task({ title, deadline, fileUrl, fileName });
  await t.save();
  return t.toObject();
}

export async function updateTask(id, data) {
  const t = await Task.findByIdAndUpdate(id, data, { new: true }).lean();
  if (!t) throw new Error('Task not found');
  return t;
}

export async function deleteTask(id) {
  const t = await Task.findByIdAndDelete(id).lean();
  if (!t) throw new Error('Task not found');
  return t;
}

// simple UI helper
export function computeStatus(task) {
  const now = new Date();
  if (!task.deadline) return { status: 'No Deadline', timeLeft: '' };
  const d = new Date(task.deadline);
  const sameDay = d.toDateString() === now.toDateString();
  if (d < now && !sameDay) return { status: 'Overdue', timeLeft: 'Deadline passed' };
  if (sameDay) return { status: 'Due Today', timeLeft: 'Due today' };
  const days = Math.ceil((d - now) / (1000*60*60*24));
  return { status: 'Upcoming', timeLeft: `${days} day(s) left` };
}
