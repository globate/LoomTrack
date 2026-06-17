/* ============================================================
   backend/routes/inventory.js
   REST API for the inventory table.

   GET    /api/inventory          → all items (with search/filter)
   GET    /api/inventory/:id      → one item
   POST   /api/inventory          → create item
   PUT    /api/inventory/:id      → update item
   DELETE /api/inventory/:id      → delete item
   GET    /api/inventory/stats    → dashboard stats
   ============================================================ */

const express = require("express");
const router  = express.Router();
const { db }  = require("../../database/database");

// ── Helpers ────────────────────────────────────────────────────

function logActivity(action, product_id, detail) {
  db.prepare(
    "INSERT INTO activity_log (action, product_id, detail) VALUES (?, ?, ?)"
  ).run(action, product_id, detail);
}

function getStatus(qty, minQty) {
  if (qty <= 0)      return "Out of Stock";
  if (qty < minQty)  return "Low Stock";
  return "In Stock";
}

// ── GET /api/inventory/stats ───────────────────────────────────
router.get("/stats", (req, res) => {
  const items = db.prepare("SELECT * FROM inventory").all();
  const stats = {
    total:      items.length,
    totalRolls: items.reduce((s, i) => s + i.qty, 0),
    inStock:    items.filter(i => i.qty > 0 && i.qty >= i.min_qty).length,
    lowStock:   items.filter(i => i.qty > 0 && i.qty < i.min_qty).length,
    outOfStock: items.filter(i => i.qty <= 0).length,
  };
  res.json(stats);
});

// ── GET /api/inventory ─────────────────────────────────────────
router.get("/", (req, res) => {
  const { search, material, zone, status } = req.query;

  let query = "SELECT * FROM inventory WHERE 1=1";
  const params = [];

  if (search) {
    query += " AND (id LIKE ? OR material LIKE ? OR supplier LIKE ? OR zone LIKE ?)";
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }
  if (material) { query += " AND material = ?"; params.push(material); }
  if (zone)     { query += " AND zone = ?";     params.push(zone); }
  query += " ORDER BY id ASC";

  let items = db.prepare(query).all(...params);

  // Status filter (computed, not stored in DB)
  if (status === "instock")  items = items.filter(i => i.qty > 0 && i.qty >= i.min_qty);
  if (status === "low")      items = items.filter(i => i.qty > 0 && i.qty <  i.min_qty);
  if (status === "out")      items = items.filter(i => i.qty <= 0);

  // Add computed status field to each item
  items = items.map(i => ({ ...i, status: getStatus(i.qty, i.min_qty) }));

  res.json(items);
});

// ── GET /api/inventory/:id ─────────────────────────────────────
router.get("/:id", (req, res) => {
  const item = db.prepare("SELECT * FROM inventory WHERE id = ?").get(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json({ ...item, status: getStatus(item.qty, item.min_qty) });
});

// ── POST /api/inventory ────────────────────────────────────────
router.post("/", (req, res) => {
  const { material, dimensions, qty, min_qty, zone, supplier } = req.body;

  // Validation
  if (!material || !dimensions || !zone || !supplier) {
    return res.status(400).json({ error: "material, dimensions, zone and supplier are required" });
  }
  if (typeof qty !== "number" || qty < 0) {
    return res.status(400).json({ error: "qty must be a non-negative number" });
  }

  // Generate next ID
  const last = db.prepare("SELECT id FROM inventory ORDER BY id DESC LIMIT 1").get();
  const lastNum = last ? parseInt(last.id.split("-")[1]) : 900;
  const newId = "PRD-" + (lastNum + 1);

  db.prepare(`
    INSERT INTO inventory (id, material, dimensions, qty, min_qty, zone, supplier)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(newId, material, dimensions, qty, min_qty || 10, zone, supplier);

  logActivity("ADD", newId, `New ${material} stock added`);

  const newItem = db.prepare("SELECT * FROM inventory WHERE id = ?").get(newId);
  res.status(201).json({ ...newItem, status: getStatus(newItem.qty, newItem.min_qty) });
});

// ── PUT /api/inventory/:id ─────────────────────────────────────
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM inventory WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Item not found" });

  const { dimensions, qty, min_qty, zone, supplier } = req.body;

  if (qty !== undefined && (typeof qty !== "number" || qty < 0)) {
    return res.status(400).json({ error: "qty must be a non-negative number" });
  }

  db.prepare(`
    UPDATE inventory
    SET dimensions = ?,
        qty        = ?,
        min_qty    = ?,
        zone       = ?,
        supplier   = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    dimensions ?? existing.dimensions,
    qty        ?? existing.qty,
    min_qty    ?? existing.min_qty,
    zone       ?? existing.zone,
    supplier   ?? existing.supplier,
    req.params.id
  );

  logActivity("EDIT", req.params.id, `Updated qty to ${qty ?? existing.qty}`);

  const updated = db.prepare("SELECT * FROM inventory WHERE id = ?").get(req.params.id);
  res.json({ ...updated, status: getStatus(updated.qty, updated.min_qty) });
});

// ── DELETE /api/inventory/:id ──────────────────────────────────
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM inventory WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Item not found" });

  db.prepare("DELETE FROM inventory WHERE id = ?").run(req.params.id);
  logActivity("DELETE", req.params.id, `${existing.material} removed from inventory`);

  res.json({ success: true, deleted: req.params.id });
});

module.exports = router;
