import mongoose from "mongoose";

const getMongoURI = () => {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL: MONGODB_URI environment variable is required in production.");
  }
  return "mongodb://127.0.0.1:27017/mediyaz";
};

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = getMongoURI();

  if (!cached.promise || mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    cached.conn = null;
    cached.promise = null;

    const opts = {
      bufferCommands: false, // Serverless Fast-Fail
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 20, // Concurrency control (prevents connection starvation under concurrent queries)
      minPoolSize: 2, // Keep warm sockets open to eliminate cold start latency
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    cached.promise = mongoose.connect(uri, opts).then((mongooseInstance) => {
      return mongooseInstance;
    }).catch((err) => {
      console.error("MongoDB Connection Error:", err.message);
      cached.promise = null;
      cached.conn = null;
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.conn = null;
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export async function dbConnect() {
  return connectToDatabase();
}

export default connectToDatabase;
