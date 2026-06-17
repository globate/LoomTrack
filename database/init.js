/* ============================================================
   database/init.js
   Creates the SQLite database, all tables, and seeds
   initial data using Node's built-in SQLite module.

   Run once with: node database/init.js
   ============================================================ */

const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");

const DB_PATH = path.join(__dirname, "loomtrack.db");

// Delete existing DB so we start clean on re-init
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
for (const ext of ["-wal", "-shm"]) {
  const f = DB_PATH + ext;
  if (fs.existsSync(f)) fs.unlinkSync(f);
}

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");

// ── Create Tables ──────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS inventory (
    id          TEXT PRIMARY KEY,
    material    TEXT NOT NULL,
    dimensions  TEXT NOT NULL,
    qty         INTEGER NOT NULL DEFAULT 0,
    min_qty     INTEGER NOT NULL DEFAULT 10,
    zone        TEXT NOT NULL,
    supplier    TEXT NOT NULL,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS shipments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id  TEXT NOT NULL,
    type        TEXT NOT NULL CHECK(type IN ('inbound','outbound')),
    qty         INTEGER NOT NULL,
    note        TEXT,
    created_at  TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES inventory(id)
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    action      TEXT NOT NULL,
    product_id  TEXT,
    detail      TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
  );
`);

// ── Seed Inventory ─────────────────────────────────────────────

const items = [
  { id:"PRD-901", material:"Persian Wool",    dimensions:"8' x 10'",  qty:24, min_qty:10, zone:"A-12", supplier:"Mirzapur Weavers" },
  { id:"PRD-902", material:"Synthetic Nylon", dimensions:"5' x 7'",   qty:3,  min_qty:10, zone:"B-03", supplier:"Delhi Synthetics" },
  { id:"PRD-903", material:"Turkish Silk",    dimensions:"9' x 12'",  qty:15, min_qty:10, zone:"C-01", supplier:"Bhadohi Silk Co." },
  { id:"PRD-904", material:"Wool Blend",      dimensions:"6' x 9'",   qty:0,  min_qty:10, zone:"A-07", supplier:"Mirzapur Weavers" },
  { id:"PRD-905", material:"Jute Natural",    dimensions:"8' x 10'",  qty:42, min_qty:15, zone:"D-02", supplier:"Kolkata Jute Mills" },
  { id:"PRD-906", material:"Persian Wool",    dimensions:"10' x 14'", qty:8,  min_qty:10, zone:"A-15", supplier:"Mirzapur Weavers" },
  { id:"PRD-907", material:"Turkish Silk",    dimensions:"5' x 7'",   qty:6,  min_qty:10, zone:"C-04", supplier:"Bhadohi Silk Co." },
  { id:"PRD-908", material:"Wool Blend",      dimensions:"9' x 12'",  qty:31, min_qty:15, zone:"B-08", supplier:"Agra Textiles" },
  { id:"PRD-909", material:"Cotton Flatweave",dimensions:"6' x 9'",   qty:18, min_qty:10, zone:"E-01", supplier:"Panipat Looms" },
  { id:"PRD-910", material:"Jute Natural",    dimensions:"5' x 7'",   qty:0,  min_qty:10, zone:"D-05", supplier:"Kolkata Jute Mills" },
  { id:"PRD-911", material:"Persian Wool",    dimensions:"6' x 9'",   qty:55, min_qty:20, zone:"A-03", supplier:"Mirzapur Weavers" },
  { id:"PRD-912", material:"Turkish Silk",    dimensions:"10' x 14'", qty:4,  min_qty:10, zone:"C-07", supplier:"Bhadohi Silk Co." },
];

const insertItem = db.prepare(`
  INSERT INTO inventory (id, material, dimensions, qty, min_qty, zone, supplier)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

for (const item of items) {
  insertItem.run(item.id, item.material, item.dimensions, item.qty, item.min_qty, item.zone, item.supplier);
}

// ── Seed Shipments ─────────────────────────────────────────────

const shipments = [
  { product_id:"PRD-901", type:"inbound",  qty:10, note:"Weekly restock from Mirzapur" },
  { product_id:"PRD-903", type:"outbound", qty:5,  note:"Export order - Dubai" },
  { product_id:"PRD-905", type:"inbound",  qty:20, note:"New batch - Jute season" },
  { product_id:"PRD-911", type:"inbound",  qty:30, note:"Bulk order fulfilled" },
  { product_id:"PRD-902", type:"outbound", qty:2,  note:"Local delivery - Jaipur" },
];

const insertShipment = db.prepare(`
  INSERT INTO shipments (product_id, type, qty, note) VALUES (?, ?, ?, ?)
`);

for (const s of shipments) {
  insertShipment.run(s.product_id, s.type, s.qty, s.note);
}

// ── Seed Activity Log ──────────────────────────────────────────

const insertActivity = db.prepare(`
  INSERT INTO activity_log (action, product_id, detail) VALUES (?, ?, ?)
`);

insertActivity.run("ADD",    "PRD-901", "Initial stock entry");
insertActivity.run("ADD",    "PRD-911", "Bulk inventory received");
insertActivity.run("DELETE", "PRD-OLD", "Discontinued SKU removed");
insertActivity.run("EDIT",   "PRD-903", "Qty updated after export shipment");

db.close();
console.log("Database initialised at:", DB_PATH);
console.log("Seeded", items.length, "inventory items");
console.log("Seeded", shipments.length, "shipments");
