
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
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  
  // Checks if the submitted information is valid.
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

  // Returns validation errors if any field is invalid.
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, message: "Please fix the highlighted fields.", errors });
  }

  // Checks if the email is already registered.
  const [existing] = await pool.query("SELECT user_id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    return res.status(409).json({ success: false, message: "An account with this email already exists." });
  }

  // Hashes the password before saving it to the database.
  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
    [full_name, email, hash]
  );

  // Creates a login session for the newly registered user.
  const user = { id: result.insertId, full_name, email, role: "user" };
  req.session.user = user;

  res.status(201).json({ success: true, message: "Account created.", user });
});

// Logs in an existing user.
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password || password.length > 200) {
    return res.status(400).json({ success: false, message: "Please enter a valid email and password." });
  }

  // Finds the user using their email address.
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  const found = rows[0];

  // Compares the entered password with the stored password hash.
  if (!found || !(await bcrypt.compare(password, found.password_hash))) {
    return res.status(401).json({ success: false, message: "Incorrect email or password." });
  }

  // Creates a login session for the authenticated user.
  const user = {
    id: found.user_id,
    full_name: found.full_name,
    email: found.email,
    role: found.role,
  };
  req.session.user = user;

  res.json({ success: true, message: "Login successful.", user });
});

// Returns the currently logged-in user's information.
router.get("/me", requireLogin, (req, res) => {
  res.json({ success: true, user: req.session.user });
});

// Logs out the user and destroys their session.
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("campusconnect.sid");
    res.json({ success: true, message: "Logged out successfully." });
  });
});

export default router;
