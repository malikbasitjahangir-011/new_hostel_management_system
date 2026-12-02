import jwt from "jsonwebtoken";

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 bytes");
  }

  return secret;
}

export function createAccessToken(user) {
  return jwt.sign(
    { role: user.accountType },
    getJwtSecret(),
    {
      algorithm: "HS256",
      subject: user._id.toString(),
      expiresIn: ACCESS_TOKEN_TTL_SECONDS
    }
  );
}
