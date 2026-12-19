const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/environment");

function getAuthUser(req) {
  try {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
      return jwt.verify(header.split(" ")[1], JWT_SECRET);
    }
  } catch (err) {}
  return null;
}

function requireAuth(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ success: false, message: "Please log in" });
  }
  req.authUser = user;
  return next();
}

module.exports = { getAuthUser, requireAuth };
