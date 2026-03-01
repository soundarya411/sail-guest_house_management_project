import mongoose from 'mongoose';

if (!process.env.NEXT_PUBLIC_MONGO_URL) {
  throw new Error('Please add MongoDB URI to .env.local');
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.NEXT_PUBLIC_MONGO_URL + '/sail_guesthouse');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};

export default connectDB;