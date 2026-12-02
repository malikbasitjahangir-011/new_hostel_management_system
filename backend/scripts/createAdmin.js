import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectToDatabase } from "../utils/database.js";
import { promptSecret, promptText } from "./securePrompt.js";

try {
  await connectToDatabase();
  const email = (await promptText("Admin email: ")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address");
  }

  if (await User.findOne({ email })) {
    throw new Error("An account with this email already exists");
  }

  const password = await promptSecret("Admin password (hidden): ");
  const confirmation = await promptSecret("Confirm password (hidden): ");
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must be at least 8 characters and at most 72 UTF-8 bytes");
  }
  if (password !== confirmation) {
    throw new Error("Passwords do not match");
  }

  await User.create({
    fullName: "HostelHub Admin",
    email,
    password: await bcrypt.hash(password, 12),
    accountType: "Admin"
  });
  console.log("Admin account created successfully");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
