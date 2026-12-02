import Room from "../models/Room.js";
import { removeRoomImage } from "../middleware/upload.js";

function cleanUpImage(imagePath) {
  removeRoomImage(imagePath).catch((error) => {
    console.error("Could not remove room image:", error.message);
  });
}

export const addRoom = (req, res) => {
  const { roomNumber, hostelName, rent, availableBeds, type, location, status } = req.body;
  const newRoom = new Room({
    roomNumber,
    hostelName,
    rent,
    availableBeds,
    type,
    location,
    status,
    ...(req.user.accountType === "Warden" ? { ownerId: req.user._id } : {}),
    ...(req.file ? { imagePath: `/uploads/${req.file.filename}` } : {})
  });

  newRoom.save()
    .then((savedRoom) => {
      res.status(201).json({ message: `Room created with ID ${savedRoom._id}` });
    })
    .catch((error) => {
      if (req.file) {
        cleanUpImage(`/uploads/${req.file.filename}`);
      }
      if (error.code === 11000) {
        return res.status(409).json({ message: "A room with this room number already exists" });
      }

      const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
      res.status(status).json({ message: status === 400 ? error.message : "Error adding room" });
    });
};

export const getRooms = (req, res) => {
  const query = req.user?.accountType === "Warden" ? { ownerId: req.user._id } : {};

  Room.find(query).select("-ownerId")
    .then((rooms) => res.json(rooms))
    .catch((error) => res.status(500).json({ message: "Error loading rooms: " + error.message }));
};

export const updateRoom = (req, res) => {
  const { roomNumber, rent, availableBeds, type, location, status, hostelName } = req.body;
  const updates = { rent, availableBeds, type, location, status, hostelName };

  if (req.file) {
    updates.imagePath = `/uploads/${req.file.filename}`;
  }

  const filter = { roomNumber };
  if (req.user.accountType === "Warden") {
    filter.ownerId = req.user._id;
  }

  Room.findOneAndUpdate(
    filter,
    updates,
    { new: false }
  )
    .then((updatedRoom) => {
      if (!updatedRoom) {
        if (req.file) {
          cleanUpImage(`/uploads/${req.file.filename}`);
        }
        return res.status(404).json({ message: "Room not found" });
      }

      if (req.file && updatedRoom.imagePath) {
        cleanUpImage(updatedRoom.imagePath);
      }

      res.json({ message: "Room updated successfully" });
    })
    .catch((error) => res.status(500).json({ message: "Error updating room: " + error.message }));
};

export const deleteRoom = (req, res) => {
  const { roomNumber } = req.body;
  const filter = { roomNumber };
  if (req.user.accountType === "Warden") {
    filter.ownerId = req.user._id;
  }

  Room.findOneAndDelete(filter)
    .then((deletedRoom) => {
      if (!deletedRoom) {
        return res.status(404).json({ message: "Room not found" });
      }

      if (deletedRoom.imagePath) {
        cleanUpImage(deletedRoom.imagePath);
      }

      res.json({ message: "Room deleted successfully" });
    })
    .catch((error) => res.status(500).json({ message: "Error deleting room: " + error.message }));
};

export const searchRooms = (req, res) => {
  const { searchRoom, maximumRent, location, searchHostel, status } = req.body;
  const query = req.user?.accountType === "Warden" ? { ownerId: req.user._id } : {};

  if (searchRoom) {
    query.roomNumber = { $regex: searchRoom, $options: "i" };
  }

  if (searchHostel) {
    query.$or = [
      { roomNumber: { $regex: searchHostel, $options: "i" } },
      { hostelName: { $regex: searchHostel, $options: "i" } }
    ];
  }

  if (maximumRent) {
    query.rent = { $lte: maximumRent };
  }

  if (location && location !== "All locations") {
    query.location = location;
  }

  if (status && status !== "All rooms") {
    query.status = status;
  }

  Room.find(query).select("-ownerId")
    .then((rooms) => res.json(rooms))
    .catch((error) => res.status(500).json({ message: "Error searching rooms: " + error.message }));
};
