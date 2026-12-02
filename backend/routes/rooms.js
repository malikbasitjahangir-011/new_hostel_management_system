import express from "express";
import {
  addRoom,
  deleteRoom,
  getRooms,
  searchRooms,
  updateRoom
} from "../controllers/roomController.js";
import { uploadRoomImage } from "../middleware/upload.js";
import { authenticateToken, authorizeRoles, optionalAuthentication } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", optionalAuthentication, getRooms);
router.post("/add", authenticateToken, authorizeRoles("Admin", "Warden"), uploadRoomImage, addRoom);
router.post("/update", authenticateToken, authorizeRoles("Admin", "Warden"), uploadRoomImage, updateRoom);
router.post("/delete", authenticateToken, authorizeRoles("Admin", "Warden"), deleteRoom);
router.post("/search", optionalAuthentication, searchRooms);

export default router;
