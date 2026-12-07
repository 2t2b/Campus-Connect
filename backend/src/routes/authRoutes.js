import express from "express";
import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Checks if the email has a valid format.
function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Registers a new user.
router.post("/register", async (req, res) => {
  const full_name = String(req.body.full_name || "").trim();
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  const errors = {};

  if (full_name.length < 2 || full_name.length > 100) {
    errors.full_name = "Enter your full name.";
  }
  if (!isEmail(email) || email.length > 150) {
    errors.email = "Enter a valid email address.";
  }
  if (!password.trim()) {
    errors.password = "Password cannot contain only spaces.";
  } else if (password.length < 6 || password.length > 200) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  const [existing] = await pool.query(
    "SELECT user_id FROM users WHERE email = ?",
    [email],
  );

  if (existing.length > 0) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
    [full_name, email, hash],
  );

  const user = {
    id: result.insertId,
    full_name,
    email,
    role: "user",
  };

  req.session.user = user;

  res.status(201).json({
    success: true,
    message: "Account created.",
    user,
  });
});

// Logs in an existing user.
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password || password.length > 200) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email and password.",
    });
  }

  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
    email,
  ]);

  const found = rows[0];

  if (!found || !(await bcrypt.compare(password, found.password_hash))) {
    return res.status(401).json({
      success: false,
      message: "Incorrect email or password.",
    });
  }

  const user = {
    id: found.user_id,
    full_name: found.full_name,
    email: found.email,
    role: found.role,
  };

  req.session.user = user;

  res.json({
    success: true,
    message: "Login successful.",
    user,
  });
});

// Returns the currently logged-in user's information.
router.get("/me", requireLogin, (req, res) => {
  res.json({
    success: true,
    user: req.session.user,
  });
});

// Updates the user's full name.
router.patch("/profile", requireLogin, async (req, res) => {
  const full_name = String(req.body.full_name || "").trim();

  if (full_name.length < 2 || full_name.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Name must be between 2 and 100 characters.",
    });
  }

  await pool.query("UPDATE users SET full_name = ? WHERE user_id = ?", [
    full_name,
    req.session.user.id,
  ]);

  req.session.user.full_name = full_name;

  res.json({
    success: true,
    message: "Name updated successfully.",
    user: req.session.user,
  });
});

// Changes the user's password.
router.patch("/password", requireLogin, async (req, res) => {
  const current_password = String(req.body.current_password || "");
  const new_password = String(req.body.new_password || "");

  if (!current_password || !new_password) {
    return res.status(400).json({
      success: false,
      message: "Please enter both passwords.",
    });
  }

  if (new_password.length < 6 || new_password.length > 200) {
    return res.status(400).json({
      success: false,
      message: "New password must be at least 6 characters.",
    });
  }

  const [rows] = await pool.query(
    "SELECT password_hash FROM users WHERE user_id = ?",
    [req.session.user.id],
  );

  if (!rows.length) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const valid = await bcrypt.compare(current_password, rows[0].password_hash);

  if (!valid) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect.",
    });
  }

  const hash = await bcrypt.hash(new_password, 10);

  await pool.query("UPDATE users SET password_hash = ? WHERE user_id = ?", [
    hash,
    req.session.user.id,
  ]);

  res.json({
    success: true,
    message: "Password changed successfully.",
  });
});

// Logs out the user and destroys their session.
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("campusconnect.sid");
    res.json({
      success: true,
      message: "Logged out successfully.",
    });
  });
});

export default router;
