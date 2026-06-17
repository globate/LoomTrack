/* ============================================================
   database/database.js
   Opens one shared SQLite connection for the whole app
   using Node's built-in SQLite module (node:sqlite).

   This requires Node.js >= 22.5.0 — no native compilation,
   no npm install needed for the database itself.

   Every route file imports { db } from here.
   ============================================================ */

const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "loomtrack.db");

if (!fs.existsSync(DB_PATH)) {
  console.error("Database not found at:", DB_PATH);
  console.error("Run 'node database/init.js' first.");
  process.exit(1);
}

const sqliteDb = new DatabaseSync(DB_PATH);
sqliteDb.exec("PRAGMA journal_mode = WAL");
sqliteDb.exec("PRAGMA foreign_keys = ON");

/* ============================================================
   Thin wrapper so route files can use the same API shape
   as better-sqlite3 (db.prepare(...).all/get/run), which
   keeps all the route code unchanged and easy to read.
   ============================================================ */
const db = {
  prepare(sql) {
    const stmt = sqliteDb.prepare(sql);
    return {
      all: (...params) => stmt.all(...params),
      get: (...params) => stmt.get(...params),
      run: (...params) => {
        const result = stmt.run(...params);
        return { lastInsertRowid: result.lastInsertRowid, changes: result.changes };
      },
    };
  },
  exec(sql) {
    return sqliteDb.exec(sql);
  },
};

module.exports = { db };
