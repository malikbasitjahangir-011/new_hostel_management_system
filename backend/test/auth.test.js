import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import { registerUser } from "../controllers/authController.js";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { ACCESS_TOKEN_TTL_SECONDS, createAccessToken, getJwtSecret } from "../utils/tokens.js";

test("access tokens contain the subject and role and expire after 15 minutes", () => {
  const previousSecret = process.env.JWT_SECRET;
  const secret = "test-secret-with-at-least-32-bytes-long";
  process.env.JWT_SECRET = secret;

  try {
    const token = createAccessToken({
      _id: "507f1f77bcf86cd799439011",
      accountType: "Warden"
    });
    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });

    assert.equal(payload.sub, "507f1f77bcf86cd799439011");
    assert.equal(payload.role, "Warden");
    assert.equal(payload.exp - payload.iat, ACCESS_TOKEN_TTL_SECONDS);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("JWT secret must be at least 32 bytes", () => {
  const previousSecret = process.env.JWT_SECRET;

  try {
    process.env.JWT_SECRET = "short";
    assert.throws(() => getJwtSecret(), /at least 32 bytes/);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("authentication rejects requests without a bearer token", async () => {
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  await authenticateToken({ headers: {} }, response, () => { nextCalled = true; });

  assert.equal(statusCode, 401);
  assert.equal(responseBody.message, "Authentication required");
  assert.equal(nextCalled, false);
});

test("authentication rejects an invalid bearer token", async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-with-at-least-32-bytes-long";
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  try {
    await authenticateToken(
      { headers: { authorization: "Bearer not-a-valid-token" } },
      response,
      () => { nextCalled = true; }
    );
    assert.equal(statusCode, 401);
    assert.equal(responseBody.message, "Access token is invalid or expired");
    assert.equal(nextCalled, false);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("authorization checks the current user's role", () => {
  let statusCode;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json() {
      return this;
    }
  };
  const authorizeAdmin = authorizeRoles("Admin");

  authorizeAdmin({ user: { accountType: "Warden" } }, response, () => { nextCalled = true; });
  assert.equal(statusCode, 403);
  assert.equal(nextCalled, false);

  authorizeAdmin({ user: { accountType: "Admin" } }, response, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
});

test("public registration rejects Admin accounts", async () => {
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  await registerUser({
    body: {
      fullName: "Admin User",
      email: "admin@example.com",
      password: "A-strong-password-123",
      accountType: "Admin"
    }
  }, response, () => { nextCalled = true; });

  assert.equal(statusCode, 400);
  assert.match(responseBody.message, /limited to Student and Warden/);
  assert.equal(nextCalled, false);
});
