
import express from "express";
import { pool } from "../config/db.js";
import { requireLogin, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

const SELECT_CLAIMS = `
  SELECT cl.*, i.title AS item_title, i.description AS item_description, i.photo_url,
         i.date_occurred, i.status AS item_status, c.name AS category_name,
         COALESCE(l.name, 'Unknown location') AS location_name,
         u.full_name AS claimant_name, u.email AS claimant_email, f.full_name AS finder_name
  FROM claims cl
  JOIN items i ON i.item_id = cl.item_id
  JOIN categories c ON c.category_id = i.category_id
  LEFT JOIN locations l ON l.location_id = i.location_id
  JOIN users u ON u.user_id = cl.claimant_id
  JOIN users f ON f.user_id = i.user_id`;

router.post("/", requireLogin, async (req, res) => {
  const me = req.session.user;
  const itemId = Number(req.body.item_id);
  const details = String(req.body.identifying_details || "").trim();

  if (!(itemId > 0)) {
    return res.status(400).json({ success: false, message: "Choose an item to claim." });
  }
  if (details.length < 15 || details.length > 2000) {
    return res.status(400).json({
      success: false,
      message: "Please fix the highlighted fields.",
      errors: {
        identifying_details: "Describe details only the owner would know (15 to 2000 characters).",
      },
    });
  }

  const [items] = await pool.query("SELECT * FROM items WHERE item_id = ?", [itemId]);
  const item = items[0];

  if (!item) {
    return res.status(404).json({ success: false, message: "Item not found." });
  }
  if (item.type !== "found") {
    return res.status(400).json({ success: false, message: "Only found items can be claimed." });
  }
  if (item.status !== "open") {
    return res.status(409).json({ success: false, message: "This item is no longer open for claims." });
  }
  if (item.user_id === me.id) {
    return res.status(400).json({ success: false, message: "You cannot claim an item you posted." });
  }

  const [active] = await pool.query(
    "SELECT claim_id FROM claims WHERE item_id = ? AND claimant_id = ? AND status IN ('pending', 'approved')",
    [itemId, me.id]
  );
  if (active.length > 0) {
    return res.status(409).json({ success: false, message: "You already have an active claim for this item." });
  }

  const [result] = await pool.query(
    "INSERT INTO claims (item_id, claimant_id, identifying_details) VALUES (?, ?, ?)",
    [itemId, me.id, details]
  );

  await pool.query(
    "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
    [item.user_id, `${me.full_name} submitted a claim for your item: ${item.title}`]
  );

  res.status(201).json({ success: true, message: "Claim submitted.", claim_id: result.insertId });
});

router.get("/mine", requireLogin, async (req, res) => {
  const [claims] = await pool.query(
    SELECT_CLAIMS + " WHERE cl.claimant_id = ? ORDER BY cl.created_at DESC",
    [req.session.user.id]
  );
  res.json({ success: true, claims });
});

router.get("/", requireAdmin, async (req, res) => {
  const { status } = req.query;

  let sql = SELECT_CLAIMS;
  const params = [];

  if (["pending", "approved", "rejected"].includes(status)) {
    sql += " WHERE cl.status = ?";
    params.push(status);
  }
  sql += " ORDER BY cl.created_at DESC";

  const [claims] = await pool.query(sql, params);
  res.json({ success: true, claims });
});

router.patch("/:id", requireAdmin, async (req, res) => {
  const status = req.body.status;
  const note = String(req.body.admin_note || "").trim().slice(0, 500);
  const adminId = req.session.user.id;

  if (status !== "approved" && status !== "rejected") {
    return res.status(400).json({ success: false, message: "Status must be approved or rejected." });
  }

  const [rows] = await pool.query("SELECT * FROM claims WHERE claim_id = ?", [req.params.id]);
  const claim = rows[0];

  if (!claim) {
    return res.status(404).json({ success: false, message: "Claim not found." });
  }
  if (claim.status !== "pending") {
    return res.status(409).json({ success: false, message: "This claim has already been reviewed." });
  }

  const [items] = await pool.query(
    "SELECT title FROM items WHERE item_id = ?",
    [claim.item_id]
  );
  const itemTitle = items[0]?.title || "your claimed item";

  await pool.query(
    "UPDATE claims SET status = ?, admin_note = ?, reviewed_by = ?, reviewed_at = NOW() WHERE claim_id = ?",
    [status, note || null, adminId, claim.claim_id]
  );

  let message = "";

  if (status === "approved") {
    message = `Your claim for "${itemTitle}" has been approved. Please check your My Activity tab for updates.`;
  } else {
    message = `Your claim for "${itemTitle}" has been rejected. Please check your My Activity tab for more details.`;
  }

  await pool.query(
    "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
    [claim.claimant_id, message]
  );

  if (status === "approved") {
    await pool.query("UPDATE items SET status = 'claimed' WHERE item_id = ?", [claim.item_id]);

    const [otherClaims] = await pool.query(
      "SELECT claim_id, claimant_id FROM claims WHERE item_id = ? AND status = 'pending' AND claim_id <> ?",
      [claim.item_id, claim.claim_id]
    );

    await pool.query(
      `UPDATE claims
       SET status = 'rejected', admin_note = 'Another claim was approved for this item.',
           reviewed_by = ?, reviewed_at = NOW()
       WHERE item_id = ? AND status = 'pending' AND claim_id <> ?`,
      [adminId, claim.item_id, claim.claim_id]
    );

    for (const other of otherClaims) {
      await pool.query(
        "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
        [
          other.claimant_id,
          `Your claim for "${itemTitle}" was rejected because another claim was approved. Please check your My Activity tab for more details.`
        ]
      );
    }
  }

  res.json({ success: true, message: `Claim ${status}.` });
});

router.delete("/:id", requireLogin, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM claims WHERE claim_id = ?", [req.params.id]);
  const claim = rows[0];

  if (!claim) {
    return res.status(404).json({ success: false, message: "Claim not found." });
  }
  if (claim.claimant_id !== req.session.user.id) {
    return res.status(403).json({ success: false, message: "You can only cancel your own claims." });
  }
  if (claim.status !== "pending") {
    return res.status(409).json({ success: false, message: "Only pending claims can be cancelled." });
  }

  await pool.query("DELETE FROM claims WHERE claim_id = ?", [claim.claim_id]);
  res.json({ success: true, message: "Claim cancelled." });
});

export default router;
