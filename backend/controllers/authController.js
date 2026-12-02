import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { ACCESS_TOKEN_TTL_SECONDS, createAccessToken } from "../utils/tokens.js";

const ALLOWED_REGISTRATION_ROLES = new Set(["Student", "Warden"]);

export const registerUser = async (req, res, next) => {
  const { fullName, email, password, accountType } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (typeof fullName !== "string" || fullName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      typeof password !== "string" || password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72 ||
      !ALLOWED_REGISTRATION_ROLES.has(accountType)) {
    return res.status(400).json({ message: "Enter valid account details. Public registration is limited to Student and Warden accounts." });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      accountType
    });

    return res.status(201).json({ message: "Account created successfully. You can now log in." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    return next(error);
  }
};

export const loginUser = async (req, res, next) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(401).json({ message: "Invalid login details" });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid login details" });
    }

    const accessToken = createAccessToken(user);
    return res.json({
      message: "Login successful",
      accessToken,
      tokenType: "Bearer",
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        accountType: user.accountType,
        phoneNumber: user.phoneNumber,
        city: user.city
      }
    });
  } catch (error) {
    return next(error);
  }
};
