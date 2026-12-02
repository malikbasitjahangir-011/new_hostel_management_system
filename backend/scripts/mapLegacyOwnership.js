import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import User from "../models/User.js";
import { connectToDatabase } from "../utils/database.js";

const args = process.argv.slice(2);
const applyChanges = args.includes("--apply");
const confirmBackup = args.includes("--confirm-backup");
const mappingPath = args.find((argument) => !argument.startsWith("--"));

if (!mappingPath || (applyChanges && !confirmBackup)) {
  throw new Error("Usage: node scripts/mapLegacyOwnership.js [--apply --confirm-backup] mapping.json");
}

const objectId = (value) => mongoose.Types.ObjectId.isValid(value) ? new mongoose.Types.ObjectId(value) : null;

try {
  await connectToDatabase();
  const mapping = JSON.parse(await readFile(resolve(mappingPath), "utf8"));
  const roomEntries = Array.isArray(mapping.rooms) ? mapping.rooms : [];
  const bookingEntries = Array.isArray(mapping.bookings) ? mapping.bookings : [];
  const roomUpdates = [];
  const bookingUpdates = [];
  const seenRooms = new Set();
  const seenBookings = new Set();

  for (const entry of roomEntries) {
    const roomId = objectId(entry.roomId);
    const wardenId = objectId(entry.wardenId);
    if (!roomId || !wardenId || seenRooms.has(String(roomId))) {
      throw new Error("Ownership mapping contains an invalid or repeated room ID");
    }
    seenRooms.add(String(roomId));

    const [room, warden] = await Promise.all([
      Room.findOne({ _id: roomId, ownerId: { $exists: false } }).select("_id"),
      User.findOne({ _id: wardenId, accountType: "Warden" }).select("_id")
    ]);
    if (!room || !warden) {
      throw new Error("A mapped room is already assigned or a Warden ID is invalid");
    }

    roomUpdates.push({
      updateOne: {
        filter: { _id: roomId, ownerId: { $exists: false } },
        update: { $set: { ownerId: wardenId } }
      }
    });
  }

  for (const entry of bookingEntries) {
    const bookingId = objectId(entry.bookingId);
    const studentId = objectId(entry.studentId);
    if (!bookingId || !studentId || seenBookings.has(String(bookingId))) {
      throw new Error("Ownership mapping contains an invalid or repeated booking ID");
    }
    seenBookings.add(String(bookingId));

    const [booking, student] = await Promise.all([
      Booking.findOne({ _id: bookingId, studentId: { $exists: false } }).select("_id"),
      User.findOne({ _id: studentId, accountType: "Student" }).select("_id")
    ]);
    if (!booking || !student) {
      throw new Error("A mapped booking is already assigned or a Student ID is invalid");
    }

    bookingUpdates.push({
      updateOne: {
        filter: { _id: bookingId, studentId: { $exists: false } },
        update: { $set: { studentId } }
      }
    });
  }

  console.log(`Rooms validated for ownership assignment: ${roomUpdates.length}`);
  console.log(`Bookings validated for ownership assignment: ${bookingUpdates.length}`);

  if (!applyChanges) {
    console.log("Dry run only. Review IDs and back up Atlas before applying.");
  } else {
    if (roomUpdates.length) await Room.bulkWrite(roomUpdates, { ordered: true });
    if (bookingUpdates.length) await Booking.bulkWrite(bookingUpdates, { ordered: true });
    console.log("Legacy ownership mappings applied");
  }
} catch (error) {
  console.error("Legacy ownership mapping failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
