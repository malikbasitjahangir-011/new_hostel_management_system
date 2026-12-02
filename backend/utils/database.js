import mongoose from "mongoose";

export function connectToDatabase() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
  return mongoose.connect(mongoUri, { dbName: "HostelHub" });
}
