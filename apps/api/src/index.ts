import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

import userRoutes from "./routes/users";
import activityRoutes from "./routes/activity";
import settingsRoutes from "./routes/settings";
import { errorHandler, notFound } from "./middleware/errorHandler";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/admin-panel";

// ─── Middleware ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Health check ───────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Routes ─────────────────────────────────────────────────────
app.use("/api/users", userRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/settings", settingsRoutes);

// ─── Error handling ─────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────────────────
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`✓ MongoDB connected: ${MONGODB_URI}`);

    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`  Routes:`);
      console.log(`    GET    /api/health`);
      console.log(`    GET    /api/users?page=1&limit=20&status=active&role=admin&search=...`);
      console.log(`    GET    /api/users/stats`);
      console.log(`    GET    /api/users/:id`);
      console.log(`    POST   /api/users`);
      console.log(`    PATCH  /api/users/:id`);
      console.log(`    DELETE /api/users/:id`);
      console.log(`    GET    /api/activity`);
      console.log(`    GET    /api/settings`);
      console.log(`    PATCH  /api/settings`);
    });
  } catch (err) {
    console.error("Failed to start:", err);
    process.exit(1);
  }
}

start();
