import express from "express";
import { pool } from "../config/db.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

const LOCATION_TYPES = ["school", "office", "mall", "terminal", "park", "neighborhood", "other"];

function readLocation(body) {
  const name = String(body.name || "").trim();
  const type = LOCATION_TYPES.includes(body.type) ? body.type : "other";
  const city = String(body.city || "").trim().slice(0, 80) || null;

  if (name.length < 2 || name.length > 120) {
    return { error: "Location name must be 2 to 120 characters." };
  }
  return { name, type, city };
}

router.get("/", async (req, res) => {
  const [locations] = await pool.query("SELECT * FROM locations ORDER BY name");
  res.json({ success: true, locations });
});

router.post("/", requireAdmin, async (req, res) => {
  const { error, name, type, city } = readLocation(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO locations (name, type, city) VALUES (?, ?, ?)",
      [name, type, city]
    );
    res.status(201).json({
      success: true,
      message: "Location added successfully.",
      location: { location_id: result.insertId, name, type, city },
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "That Location already exists." });
    }
    throw err;
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const { error, name, type, city } = readLocation(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const [result] = await pool.query(
      "UPDATE locations SET name = ?, type = ?, city = ? WHERE location_id = ?",
      [name, type, city, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Location not found." });
    }
    res.json({ success: true, message: "Location updated successfully." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "That Location already exists." });
    }
    throw err;
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM locations WHERE location_id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Location not found." });
    }
    res.json({ success: true, message: "Location deleted successfully." });
  } catch (error) {
    if (error.errno === 1451) {
      return res.status(409).json({
        success: false,
        message: "This Location is used by existing items and cannot be deleted.",
      });
    }
    throw error;
  }
});

export default router;
