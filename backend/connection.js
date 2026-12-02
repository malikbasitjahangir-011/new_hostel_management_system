import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { connectToDatabase } from "./utils/database.js";
import authRoutes from "./routes/auth.js";
import roomRoutes from "./routes/rooms.js";
import bookingRoutes from "./routes/bookings.js";
import profileRoutes from "./routes/profile.js";
import { uploadsDirectory } from "./middleware/upload.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
app.use("/uploads", express.static(uploadsDirectory));
app.use("/auth", authRoutes);
app.use("/rooms", roomRoutes);
app.use("/bookings", bookingRoutes);
app.use("/profile", profileRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: "An unexpected server error occurred" });
});

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("Set JWT_SECRET to a random value of at least 32 bytes in backend/.env");
}

const port = Number(process.env.PORT) || 3000;

connectToDatabase()
  .then(() => {
    console.log("Connected to MongoDB");
    console.log("Database:", mongoose.connection.name);
    console.log("MongoDB host:", mongoose.connection.host);

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB is not connected. Server was not started:", error.message);
  });

export default app;
