const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  // Fail promptly instead of accepting requests that buffer without a connection.
  mongoose.set('bufferCommands', false);
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
};

module.exports = connectDB;
