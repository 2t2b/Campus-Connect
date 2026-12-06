import express from "express";
import { pool } from "../config/db.js";
import { requireLogin } from "../middleware/authMiddleware.js";
import { upload, deleteFile } from "../middleware/uploadMiddleware.js";

const router = express.Router();
const STATUSES = ["open", "claimed", "closed"];

// Common query for getting item details
const SELECT_ITEMS = `
  SELECT i.*, c.name AS category_name, l.name AS location_name,
         l.type AS location_type, l.city AS location_city,
         u.full_name AS reporter_name
  FROM items i
  JOIN categories c ON c.category_id = i.category_id
  LEFT JOIN locations l ON l.location_id = i.location_id
  JOIN users u ON u.user_id = i.user_id`;

function isDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value));
}

function isId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

// Checks if the submitted item details are valid
function checkItem(item) {
  const errors = {};
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  if (!["lost", "found"].includes(item.type))
    errors.type = "Choose lost or found.";
  if (item.title.length < 3 || item.title.length > 150)
    errors.title = "Title must be 3 to 150 characters.";
  if (item.description.length < 10 || item.description.length > 2000)
    errors.description = "Description must be 10 to 2000 characters.";
  if (!isId(item.category_id)) errors.category_id = "Choose a category.";

  if (item.location_id === null && !item.specific_location) {
    errors.specific_location = "Enter a specific location.";
  } else if (item.location_id !== null && !isId(item.location_id)) {
    errors.location_id = "Choose a valid location.";
  }

  if (!isDate(item.date_occurred) || item.date_occurred > tomorrow) {
    errors.date_occurred = "Enter a valid date that is not in the future.";
  }

  return errors;
}

// Get and filter all items
router.get("/", async (req, res) => {
  const {
    type,
    category_id,
    location_id,
    date_from,
    date_to,
    specific_location,
  } = req.query;
  const q = String(req.query.q || "").trim();
  const status = [...STATUSES, "all"].includes(req.query.status)
    ? req.query.status
    : "open";

  const where = [];
  const params = [];

  if (["lost", "found"].includes(type)) {
    where.push("i.type = ?");
    params.push(type);
  }
  if (isId(category_id)) {
    where.push("i.category_id = ?");
    params.push(Number(category_id));
  }
  if (isId(location_id)) {
    where.push("i.location_id = ?");
    params.push(Number(location_id));
  }
  if (isDate(date_from)) {
    where.push("i.date_occurred >= ?");
    params.push(date_from);
  }
  if (isDate(date_to)) {
    where.push("i.date_occurred <= ?");
    params.push(date_to);
  }
  if (q) {
    where.push("(i.title LIKE ? OR i.description LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }
  if (specific_location) {
    where.push("(l.name LIKE ? OR i.specific_location LIKE ?)");
    params.push(`%${specific_location}%`, `%${specific_location}%`);
  }
  if (status !== "all") {
    where.push("i.status = ?");
    params.push(status);
  }

  let sql = SELECT_ITEMS;
  if (where.length) sql += " WHERE " + where.join(" AND ");
  sql += " ORDER BY i.created_at DESC LIMIT 60";

  const [items] = await pool.query(sql, params);
  res.json({ success: true, items });
});

// Get items reported by the logged-in user
router.get("/mine", requireLogin, async (req, res) => {
  const [items] = await pool.query(
    SELECT_ITEMS + " WHERE i.user_id = ? ORDER BY i.created_at DESC",
    [req.session.user.id],
  );

  res.json({ success: true, items });
});

// Get one item's details
router.get("/:id", async (req, res) => {
  const [rows] = await pool.query(SELECT_ITEMS + " WHERE i.item_id = ?", [
    req.params.id,
  ]);

  if (!rows.length) {
    return res.status(404).json({ success: false, message: "Item not found." });
  }

  const item = rows[0];
  const me = req.session.user;

  if (me) {
    const [claims] = await pool.query(
      `SELECT claim_id, status, admin_note, created_at FROM claims
       WHERE item_id = ? AND claimant_id = ? ORDER BY created_at DESC LIMIT 1`,
      [item.item_id, me.id],
    );

    item.my_claim = claims[0] || null;

    // Get the lost item's owner's email for contact information
    if (item.type === "lost") {
      const [owners] = await pool.query(
        "SELECT email FROM users WHERE user_id = ?",
        [item.user_id],
      );
      item.reporter_email = owners[0].email;
    }
  }

  res.json({ success: true, item });
});

// Create a new lost or found item
router.post("/", requireLogin, upload.single("photo"), async (req, res) => {
  const isOther = req.body.location_id === "other";

  // Get the original lost item ID, if this found report is linked to one
  const relatedItemId = req.body.related_item_id || null;
  let lostItem = null;

  // Check that the linked item exists, is lost, and is still open
  if (relatedItemId) {
    const [rows] = await pool.query(
      "SELECT item_id, user_id FROM items WHERE item_id = ? AND type = 'lost' AND status = 'open'",
      [relatedItemId],
    );

    if (!rows.length) {
      if (req.file) deleteFile(req.file.filename);
      return res.status(400).json({
        success: false,
        message: "The linked lost item is no longer available.",
      });
    }

    lostItem = rows[0];
  }

  const item = {
    type: req.body.type,
    title: String(req.body.title || "").trim(),
    description: String(req.body.description || "").trim(),
    category_id: req.body.category_id,
    location_id: isOther ? null : req.body.location_id,
    specific_location: isOther
      ? String(req.body.specific_location || "").trim()
      : null,
    date_occurred: String(req.body.date_occurred || ""),
  };

  const errors = checkItem(item);

  if (Object.keys(errors).length) {
    if (req.file) deleteFile(req.file.filename);
    return res.status(400).json({
      success: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  try {
    // Save the new item and its connection to the original lost item
    const [result] = await pool.query(
      `INSERT INTO items
       (user_id, category_id, location_id, specific_location, type, title, description, photo_url, date_occurred, related_item_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.session.user.id,
        item.category_id,
        item.location_id,
        item.specific_location,
        item.type,
        item.title,
        item.description,
        req.file ? `/uploads/${req.file.filename}` : null,
        item.date_occurred,
        relatedItemId,
      ],
    );

    // Notify the owner of the original lost item
    if (
      lostItem &&
      lostItem.user_id !== req.session.user.id &&
      item.type === "found"
    ) {
      await pool.query(
        "INSERT INTO notifications (user_id, message, item_id) VALUES (?, ?, ?)",
        [
          lostItem.user_id,
          `Someone reported a found item related to your lost item: ${item.title}.`,
          result.insertId,
        ],
      );
    }

    res.status(201).json({
      success: true,
      message: "Report saved.",
      item_id: result.insertId,
    });
  } catch (error) {
    if (req.file) deleteFile(req.file.filename);
    throw error;
  }
});

// Update an item's status
router.patch("/:id/status", requireLogin, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM items WHERE item_id = ?", [
    req.params.id,
  ]);
  const item = rows[0];
  const me = req.session.user;
  const { status } = req.body;

  if (!item)
    return res.status(404).json({ success: false, message: "Item not found." });
  if (item.user_id !== me.id && me.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "You can only update your own reports.",
    });
  }
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status." });
  }

  await pool.query("UPDATE items SET status = ? WHERE item_id = ?", [
    status,
    item.item_id,
  ]);
  res.json({ success: true, message: "Item status updated successfully." });
});

// Edit an existing item
router.put("/:id", requireLogin, upload.single("photo"), async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM items WHERE item_id = ?", [
    req.params.id,
  ]);
  const old = rows[0];
  const me = req.session.user;
  const body = req.body;

  if (!old) {
    if (req.file) deleteFile(req.file.filename);
    return res.status(404).json({ success: false, message: "Item not found." });
  }
  if (old.user_id !== me.id && me.role !== "admin") {
    if (req.file) deleteFile(req.file.filename);
    return res
      .status(403)
      .json({ success: false, message: "You can only edit your own reports." });
  }

  const item = {
    type: body.type || old.type,
    title: String(body.title || old.title).trim(),
    description: String(body.description || old.description).trim(),
    category_id: body.category_id || old.category_id,
    location_id: body.location_id || old.location_id,
    date_occurred: body.date_occurred || old.date_occurred,
    status: body.status || old.status,
  };

  const errors = checkItem(item);
  if (!STATUSES.includes(item.status)) errors.status = "Invalid status.";

  if (Object.keys(errors).length) {
    if (req.file) deleteFile(req.file.filename);
    return res.status(400).json({
      success: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  await pool.query(
    `UPDATE items SET type = ?, title = ?, description = ?, category_id = ?,
     location_id = ?, date_occurred = ?, status = ?, photo_url = ?
     WHERE item_id = ?`,
    [
      item.type,
      item.title,
      item.description,
      item.category_id,
      item.location_id,
      item.date_occurred,
      item.status,
      req.file ? `/uploads/${req.file.filename}` : old.photo_url,
      old.item_id,
    ],
  );

  if (req.file) deleteFile(old.photo_url);
  res.json({ success: true, message: "Item updated successfully." });
});

// Delete an item
router.delete("/:id", requireLogin, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM items WHERE item_id = ?", [
    req.params.id,
  ]);
  const item = rows[0];
  const me = req.session.user;

  if (!item)
    return res.status(404).json({ success: false, message: "Item not found." });
  if (item.user_id !== me.id && me.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "You can only delete your own reports.",
    });
  }

  await pool.query("DELETE FROM items WHERE item_id = ?", [item.item_id]);
  deleteFile(item.photo_url);

  res.json({ success: true, message: "Item deleted successfully." });
});

export default router;
