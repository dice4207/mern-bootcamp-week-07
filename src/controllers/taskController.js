import mongoose from 'mongoose';
import Task from '../models/Task.js';

function view(task) {
  return { id: task.id, title: task.title, status: task.status, dueDate: task.dueDate };
}

export async function listTasks(req, res) {
  const tasks = await Task.find().sort({ createdAt: -1 }).limit(100);
  res.json(tasks.map(view));
}

export async function createTask(req, res) {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 120) return res.status(400).json({ error: 'Title must contain 1–120 characters.' });
  const task = await Task.create({ title });
  res.status(201).json(view(task));
}

export async function updateTask(req, res) {
  const { status } = req.body ?? {};
  if (!['todo', 'done'].includes(status)) return res.status(400).json({ error: 'Use status todo or done.' });
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ error: 'Task not found.' });
  const task = await Task.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  res.json(view(task));
}

export async function deleteTask(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ error: 'Task not found.' });
  if (!await Task.findByIdAndDelete(req.params.id)) return res.status(404).json({ error: 'Task not found.' });
  res.sendStatus(204);
}
