import "dotenv/config";
import fs from "node:fs";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true,
});

const sql = fs.readFileSync("../database/schema.sql", "utf8");
await connection.query(sql);

console.log("Database tables created.");
await connection.end();
