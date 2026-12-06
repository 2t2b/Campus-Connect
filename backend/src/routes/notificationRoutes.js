
import express from "express";
import { pool } from "../config/db.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get the logged-in user's notifications
router.get("/", requireLogin, async (req, res) => {
  const [notifications] = await pool.query(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
    [req.session.user.id]
  );

  res.json({ success: true, notifications });
});

// Mark a notification as read
router.patch("/:id/read", requireLogin, async (req, res) => {
  await pool.query(
    "UPDATE notifications SET is_read = TRUE WHERE notification_id = ? AND user_id = ?",
    [req.params.id, req.session.user.id]
  );

  res.json({ success: true, message: "Notification marked as read." });
});

export default router;
