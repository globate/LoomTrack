/* ============================================================
   backend/server.js — Express Application Entry Point

   Routes:
     GET  /                  → serves frontend/index.html
     GET  /inventory         → serves frontend/pages/inventory.html
     GET  /shipments         → serves frontend/pages/shipments.html
     *    /api/inventory     → inventory CRUD routes
     *    /api/shipments     → shipments routes

   Run: node backend/server.js
   Dev: npx nodemon backend/server.js
   ============================================================ */

require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const path    = require("path");

const inventoryRoutes = require("./routes/inventory");
const shipmentsRoutes = require("./routes/shipments");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve all frontend static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname, "../frontend")));

// ── API Routes ─────────────────────────────────────────────────
app.use("/api/inventory", inventoryRoutes);
app.use("/api/shipments", shipmentsRoutes);

// Activity log endpoint
const { db } = require("../database/database");
app.get("/api/activity", (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const rows = db.prepare(
    "SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?"
  ).all(limit);
  res.json(rows);
});

// ── HTML Page Routes ───────────────────────────────────────────
// These serve specific HTML files for client-side navigation
app.get("/inventory", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/pages/inventory.html"))
);
app.get("/shipments", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/pages/shipments.html"))
);

// Catch-all: serve index.html for any unknown route
app.get("*", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/index.html"))
);

// ── Error Handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start Server ───────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  LoomTrack running at http://localhost:${PORT}`);
  console.log(`  API:      http://localhost:${PORT}/api/inventory`);
  console.log(`  Mode:     ${process.env.NODE_ENV || "development"}\n`);
});
