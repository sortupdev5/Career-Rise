import mongoose from "mongoose";

let cached = globalThis.__mongooseConnection;

const connectDB = async () => {
  if (cached?.conn) {
    return cached.conn;
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }
  if (!cached) {
    cached = globalThis.__mongooseConnection = { conn: null, promise: null };
  }
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI)
      .then((m) => {
        console.log("Database connected successfully");
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        console.error("Error connecting to database:", err.message);
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectDB;
