import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('Set MONGO_URI before starting TaskFlow.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
}
