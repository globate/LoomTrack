/* ============================================================
   backend/routes/shipments.js
   GET  /api/shipments        → recent shipments
   POST /api/shipments        → log a new shipment
   GET  /api/activity         → activity log
   ============================================================ */

const express = require("express");
const router  = express.Router();
const { db }  = require("../../database/database");

// ── GET /api/shipments ─────────────────────────────────────────
router.get("/", (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const rows = db.prepare(`
    SELECT s.*, i.material, i.zone
    FROM shipments s
    LEFT JOIN inventory i ON s.product_id = i.id
    ORDER BY s.created_at DESC
    LIMIT ?
  `).all(limit);
  res.json(rows);
});

// ── POST /api/shipments ────────────────────────────────────────
router.post("/", (req, res) => {
  const { product_id, type, qty, note } = req.body;
  if (!product_id || !type || !qty) {
    return res.status(400).json({ error: "product_id, type and qty are required" });
  }
  if (!["inbound","outbound"].includes(type)) {
    return res.status(400).json({ error: "type must be 'inbound' or 'outbound'" });
  }

  // Check product exists
  const item = db.prepare("SELECT * FROM inventory WHERE id = ?").get(product_id);
  if (!item) return res.status(404).json({ error: "Product not found" });

  // Update inventory qty
  const delta = type === "inbound" ? qty : -qty;
  const newQty = Math.max(0, item.qty + delta);
  db.prepare("UPDATE inventory SET qty = ?, updated_at = datetime('now') WHERE id = ?")
    .run(newQty, product_id);

  // Log shipment
  const result = db.prepare(
    "INSERT INTO shipments (product_id, type, qty, note) VALUES (?, ?, ?, ?)"
  ).run(product_id, type, qty, note || null);

  res.status(201).json({
    id: result.lastInsertRowid,
    product_id, type, qty, note,
    new_inventory_qty: newQty
  });
});

module.exports = router;
