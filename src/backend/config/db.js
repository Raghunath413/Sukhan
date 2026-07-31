import mongoose from "mongoose";

const DATABASE_URL = process.env.DATABASE_CONNECTION_STRING;

if (!DATABASE_URL) {
  throw new Error("DATABASE_CONNECTION_STRING is not defined");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {

    cached.promise = mongoose.connect(DATABASE_URL, {
      bufferCommands: false
    }).then((mongoose) => mongoose);

  }

  cached.conn = await cached.promise;

  return cached.conn;
};

export default connectDB;