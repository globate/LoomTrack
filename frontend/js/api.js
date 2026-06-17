/* ============================================================
   js/api.js — Fetch wrappers for every backend endpoint.

   LESSON: This is the "API layer". Every function here does
   ONE thing: talk to the backend and return the data.
   The rest of the app never calls fetch() directly — it
   always goes through these functions. This makes it easy
   to swap the backend later without touching the UI code.
   ============================================================ */

const API_BASE = "/api";

// ── Generic fetch helper ───────────────────────────────────────
// Wraps fetch with error handling so we don't repeat try/catch everywhere

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

// ── Inventory API ──────────────────────────────────────────────

// GET all inventory (with optional search/filter params)
async function fetchInventory(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return apiFetch(`${API_BASE}/inventory${qs ? "?" + qs : ""}`);
}

// GET stats for dashboard cards
async function fetchStats() {
  return apiFetch(`${API_BASE}/inventory/stats`);
}

// GET single item by ID
async function fetchItemById(id) {
  return apiFetch(`${API_BASE}/inventory/${id}`);
}

// POST — create new item
async function createItem(itemData) {
  return apiFetch(`${API_BASE}/inventory`, {
    method: "POST",
    body: JSON.stringify(itemData),
  });
}

// PUT — update existing item
async function updateItem(id, updates) {
  return apiFetch(`${API_BASE}/inventory/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

// DELETE — remove item
async function deleteItem(id) {
  return apiFetch(`${API_BASE}/inventory/${id}`, {
    method: "DELETE",
  });
}

// ── Shipments API ──────────────────────────────────────────────

async function fetchShipments(limit = 20) {
  return apiFetch(`${API_BASE}/shipments?limit=${limit}`);
}

async function createShipment(shipmentData) {
  return apiFetch(`${API_BASE}/shipments`, {
    method: "POST",
    body: JSON.stringify(shipmentData),
  });
}

// ── Activity Log API ───────────────────────────────────────────

async function fetchActivity(limit = 20) {
  return apiFetch(`${API_BASE}/activity?limit=${limit}`);
}
