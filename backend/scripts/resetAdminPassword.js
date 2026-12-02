import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectToDatabase } from "../utils/database.js";
import { promptSecret, promptText } from "./securePrompt.js";

try {
  await connectToDatabase();
  const email = (await promptText("Admin email: ")).toLowerCase();
  const admin = await User.findOne({ email, accountType: "Admin" });
  if (!admin) {
    throw new Error("No Admin account exists for that email");
  }

  const password = await promptSecret("New password (hidden): ");
  const confirmation = await promptSecret("Confirm new password (hidden): ");
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must be at least 8 characters and at most 72 UTF-8 bytes");
  }
  if (password !== confirmation) {
    throw new Error("Passwords do not match");
  }

  admin.password = await bcrypt.hash(password, 12);
  await admin.save();
  console.log("Admin password reset successfully");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
