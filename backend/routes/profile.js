import express from "express";
import { updateProfile } from "../controllers/profileController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/update", authenticateToken, updateProfile);

export default router;
