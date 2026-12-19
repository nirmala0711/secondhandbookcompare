const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../src/config/environment");
const { getAuthUser, requireAuth } = require("../src/middleware/authMiddleware");

test("getAuthUser rejects missing authorization", () => {
  assert.equal(getAuthUser({ headers: {} }), null);
});

test("getAuthUser accepts a valid bearer token", () => {
  const token = jwt.sign({ id: "user-1", email: "reader@example.com" }, JWT_SECRET);
  const user = getAuthUser({ headers: { authorization: `Bearer ${token}` } });
  assert.equal(user.id, "user-1");
});

test("requireAuth returns 401 for unauthenticated requests", () => {
  let statusCode;
  let body;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(value) {
      body = value;
      return this;
    },
  };

  requireAuth({ headers: {} }, res, () => {
    throw new Error("next should not be called");
  });

  assert.equal(statusCode, 401);
  assert.equal(body.success, false);
});
