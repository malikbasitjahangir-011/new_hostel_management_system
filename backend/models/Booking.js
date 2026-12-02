import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  bookingNumber: {
    type: String,
    required: true,
    unique: true,
    default: () => `BK-${Math.floor(1000 + Math.random() * 9000)}`
  },
  roomNumber: { type: String, required: true },
  fullName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  moveInDate: { type: String, required: true },
  notes: { type: String },
  reason: { type: String },
  status: { type: String, default: "Pending" },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
});

export default mongoose.model("Booking", bookingSchema);
