import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./config/db.js";

async function addUser(name, email, password, role) {
  const [rows] = await pool.query("SELECT user_id FROM users WHERE email = ?", [email]);
  if (rows.length > 0) {
    return rows[0].user_id;
  }

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    [name, email, hash, role]
  );
  return result.insertId;
}

const adminName = process.env.ADMIN_NAME || "CampusConnect Admin";
const adminEmail = (process.env.ADMIN_EMAIL || "admin@gmail.com").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

await addUser(adminName, adminEmail, adminPassword, "admin");
await addUser("Demo User", "demo@gmail.com", "demo123", "user");

console.log(`Admin ready: ${adminEmail} / ${adminPassword}`);
console.log("Demo user: demo@gmail.com / demo123");

await pool.end();
