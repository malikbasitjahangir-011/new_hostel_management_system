import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  accountType: { type: String, required: true, enum: ["Admin", "Warden", "Student"] },
  phoneNumber: { type: String },
  city: { type: String }
});

export default mongoose.model("User", userSchema);
