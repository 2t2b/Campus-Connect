import express from "express";
import { pool } from "../config/db.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

function checkName(name) {
  return name.length >= 2 && name.length <= 60;
}

router.get("/", async (req, res) => {
  const [categories] = await pool.query("SELECT * FROM categories ORDER BY name");
  res.json({ success: true, categories });
});

router.post("/", requireAdmin, async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!checkName(name)) {
    return res.status(400).json({ success: false, message: "Category name must be 2 to 60 characters." });
  }

  try {
    const [result] = await pool.query("INSERT INTO categories (name) VALUES (?)", [name]);
    res.status(201).json({
      success: true,
      message: "Category added successfully.",
      category: { category_id: result.insertId, name },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "That Category already exists." });
    }
    throw error;
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!checkName(name)) {
    return res.status(400).json({ success: false, message: "Category name must be 2 to 60 characters." });
  }

  try {
    const [result] = await pool.query("UPDATE categories SET name = ? WHERE category_id = ?", [name, req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }
    res.json({ success: true, message: "Category updated successfully." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "That Category already exists." });
    }
    throw error;
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM categories WHERE category_id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }
    res.json({ success: true, message: "Category deleted successfully." });
  } catch (error) {
    if (error.errno === 1451) {
      return res.status(409).json({
        success: false,
        message: "This Category is used by existing items and cannot be deleted.",
      });
    }
    throw error;
  }
});

export default router;
