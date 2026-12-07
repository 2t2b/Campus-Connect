import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import session from "express-session";
import { uploadDir } from "./middleware/uploadMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import locationRoutes from "./routes/locationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = [
  "https://campus-connect-si8k.onrender.com",
  "https://reasonable-flexibility-production-ae5da809.up.railway.app",
  "http://localhost:5173",
];

// Allows the app to recognize the proxy when deployed.
if (isProduction) {
  app.set("trust proxy", 1);
}

// Adds security headers to protect the application.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Allows the frontend to communicate with the backend.
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// Allows the backend to read JSON data from requests.
// Limits request size to 10 KB.
app.use(express.json({ limit: "10kb" }));

// Manages user login sessions.
app.use(
  session({
    name: "campusconnect.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 2, // Session expires after 2 hours.
    },
  }),
);

// Makes uploaded photos accessible through the /uploads URL.
app.use("/uploads", express.static(uploadDir));

// Checks if the backend is running.
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "CampusConnect API is running." });
});

// Connects the different API routes to the backend.
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/notifications", notificationRoutes);

// Returns an error when the requested API route does not exist.
app.use((req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found." });
});

// Handles errors that occur during requests.
app.use((error, req, res, next) => {
  // Handles photo uploads that exceed the 5 MB limit.
  if (error.code === "LIMIT_FILE_SIZE") {
    return res
      .status(400)
      .json({ success: false, message: "Photo must be 5 MB or smaller." });
  }

  // Handles invalid input or upload errors.
  if (error.status === 400) {
    return res.status(400).json({ success: false, message: error.message });
  }

  // Handles database errors caused by invalid category or location references.
  if (error.errno === 1452) {
    return res
      .status(400)
      .json({
        success: false,
        message: "The selected category or location does not exist.",
      });
  }

  // Logs unexpected errors and sends a general error message.
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error." });
});

export default app;
