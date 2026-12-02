import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectToDatabase } from "../utils/database.js";

const isBcryptHash = (value) => typeof value === "string" && /^\$2[aby]\$\d\d\$/.test(value);
const args = new Set(process.argv.slice(2));
const applyChanges = args.has("--apply-password-hash") && args.has("--confirm-backup");

if (args.has("--apply-password-hash") !== args.has("--confirm-backup")) {
  throw new Error("Applying migration requires both --apply-password-hash and --confirm-backup");
}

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

  const updates = [];
  let alreadyHashed = 0;
  let duplicateEmailsSkipped = 0;
  let invalidPasswordsSkipped = 0;

  for (const user of users) {
    if (isBcryptHash(user.password)) {
      alreadyHashed += 1;
      continue;
    }

    const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
    const duplicateEmail = email && emailCounts.get(email) > 1;
    if (duplicateEmail) {
      duplicateEmailsSkipped += 1;
      continue;
    }

    if (!email || typeof user.password !== "string" || Buffer.byteLength(user.password, "utf8") > 72) {
      invalidPasswordsSkipped += 1;
      continue;
    }

    updates.push({
      updateOne: {
        filter: { _id: user._id, password: user.password },
        update: {
          $set: {
            email,
            password: await bcrypt.hash(user.password, 12)
          }
        }
      }
    });
  }

  console.log(`Users to migrate: ${updates.length}`);
  console.log(`Already hashed: ${alreadyHashed}`);
  console.log(`Skipped due to duplicate normalized emails: ${duplicateEmailsSkipped}`);
  console.log(`Skipped due to invalid or overlong passwords: ${invalidPasswordsSkipped}`);

  if (!applyChanges) {
    console.log("Dry run only. Back up Atlas, resolve duplicate emails, then rerun with --apply-password-hash --confirm-backup.");
  } else if (updates.length) {
    const result = await User.collection.bulkWrite(updates, { ordered: false });
    console.log(`Passwords migrated: ${result.modifiedCount}`);
  }
} catch (error) {
  console.error("Legacy password migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
