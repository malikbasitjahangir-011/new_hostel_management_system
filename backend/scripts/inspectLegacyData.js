import "dotenv/config";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import User from "../models/User.js";
import { connectToDatabase } from "../utils/database.js";

const isBcryptHash = (value) => typeof value === "string" && /^\$2[aby]\$\d\d\$/.test(value);

try {
  await connectToDatabase();

  const users = await User.collection.find({}, { projection: { email: 1, password: 1 } }).toArray();
  const emailCounts = new Map();
  for (const user of users) {
    const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
    if (email) {
      emailCounts.set(email, (emailCounts.get(email) || 0) + 1);
    }
  }

  const duplicateEmailGroups = [...emailCounts.values()].filter((count) => count > 1).length;
  const plainTextPasswords = users.filter((user) => typeof user.password === "string" && !isBcryptHash(user.password)).length;
  const ownerlessRooms = await Room.countDocuments({ ownerId: { $exists: false } });
  const ownerlessBookings = await Booking.countDocuments({ studentId: { $exists: false } });

  console.log(`Users: ${users.length}`);
  console.log(`Plain-text passwords requiring migration: ${plainTextPasswords}`);
  console.log(`Duplicate normalized email groups: ${duplicateEmailGroups}`);
  console.log(`Rooms without an assigned Warden: ${ownerlessRooms}`);
  console.log(`Bookings without an assigned Student: ${ownerlessBookings}`);
} catch (error) {
  console.error("Legacy data inspection failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
