import express from "express";
import rateLimit from "express-rate-limit";
import { loginUser, registerUser } from "../controllers/authController.js";

const router = express.Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Try again later." }
});

router.post("/register", authRateLimit, registerUser);
router.post("/login", authRateLimit, loginUser);

export default router;
