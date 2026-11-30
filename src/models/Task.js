import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true, maxlength: 120 },
  status: { type: String, enum: ['todo', 'done'], default: 'todo' },
  dueDate: { type: Date, default: null },
}, { timestamps: true });

// TODO: Extend the schema with one validated field and document its API contract.
export default mongoose.model('Task', taskSchema);
