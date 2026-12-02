import Booking from "../models/Booking.js";
import Room from "../models/Room.js";

const createBookingNumber = () => `BK-${Math.floor(1000 + Math.random() * 9000)}`;

export const addBooking = async (req, res, next) => {
  const { roomNumber, phoneNumber, moveInDate, notes } = req.body;

  if (!roomNumber || !phoneNumber || !moveInDate) {
    return res.status(400).json({ message: "Room, phone number, and move-in date are required" });
  }

  try {
    const room = await Room.findOne({
      roomNumber,
      status: "Available",
      availableBeds: { $gt: 0 }
    });

    if (!room) {
      return res.status(409).json({ message: "This room is unavailable or has no beds left" });
    }

    const booking = await Booking.create({
      bookingNumber: createBookingNumber(),
      roomNumber,
      fullName: req.user.fullName,
      phoneNumber,
      moveInDate,
      notes,
      studentId: req.user._id
    });

    return res.status(201).json({ message: `Booking created with number ${booking.bookingNumber}` });
  } catch (error) {
    return next(error);
  }
};

export const cancelBooking = (req, res, next) => {
  const bookingNumber = String(req.body.bookingNumber || "").trim().toUpperCase();

  Booking.deleteOne({ bookingNumber, studentId: req.user._id })
    .then((result) => {
      if (!result.deletedCount) {
        return res.status(404).json({ message: "Booking not found for this account" });
      }

      return res.json({ message: "Booking deleted successfully" });
    })
    .catch(next);
};
