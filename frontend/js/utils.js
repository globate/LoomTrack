/* ============================================================
   js/utils.js — Shared helper functions
   ============================================================ */

function getStatus(qty, minQty) {
  if (qty <= 0)     return "Out of Stock";
  if (qty < minQty) return "Low Stock";
  return "In Stock";
}
function getBadgeClass(status) {
  return { "In Stock":"badge-instock","Low Stock":"badge-lowstock","Out of Stock":"badge-outofstock" }[status] || "badge-instock";
}
function getRowClass(status) {
  return { "Out of Stock":"row-out","Low Stock":"row-low" }[status] || "row-ok";
}

function showToast(message, type = "success") {
  const el  = document.getElementById("liveToast");
  const msg = document.getElementById("toastMessage");
  if (!el || !msg) return;
  el.className = "lt-toast " + type;
  msg.textContent = message;
  el.classList.add("show");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("show"), 3500);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function updateClock() {
  setText("liveClock", new Date().toLocaleTimeString("en-IN", { hour12: false }));
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
}
