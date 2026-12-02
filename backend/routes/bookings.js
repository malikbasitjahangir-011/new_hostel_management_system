import express from "express";
import { addBooking, cancelBooking } from "../controllers/bookingController.js";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/place", authenticateToken, authorizeRoles("Student"), addBooking);
router.post("/cancel", authenticateToken, authorizeRoles("Student"), cancelBooking);

export default router;
