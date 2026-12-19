const express = require("express");
const {
  handleRegister,
  handleLogin,
  getCurrentUser,
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", handleRegister);
router.post("/signup", handleRegister);
router.post("/login", handleLogin);
router.post("/signin", handleLogin);
router.get("/me", requireAuth, getCurrentUser);

module.exports = router;
