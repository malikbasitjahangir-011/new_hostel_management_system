import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret } from "../utils/tokens.js";

export async function authenticateToken(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({ message: "Invalid access token" });
    }

    const user = await User.findById(payload.sub).select("_id fullName email accountType");
    if (!user) {
      return res.status(401).json({ message: "Account is no longer available" });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Access token is invalid or expired" });
    }

    return next(error);
  }
}

export function optionalAuthentication(req, res, next) {
  if (!req.headers.authorization) {
    return next();
  }

  return authenticateToken(req, res, next);
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.accountType)) {
      return res.status(403).json({ message: "You are not allowed to perform this action" });
    }

    return next();
  };
}
