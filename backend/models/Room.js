import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  hostelName: { type: String, required: true },
  rent: { type: Number, required: true },
  availableBeds: { type: Number, default: 1 },
  type: { type: String },
  location: { type: String },
  status: { type: String, default: "Available" },
  imagePath: { type: String },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
});

export default mongoose.model("Room", roomSchema);
