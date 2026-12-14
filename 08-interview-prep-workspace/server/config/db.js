import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Missing MONGO_URI environment variable.");
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
