/* ============================================================
   js/inventory.js — Load, search, filter and sort inventory
   ============================================================ */

let currentSort = { col: null, dir: "asc" };
let activeFilters = { status: "all", material: "", zone: "" };

// ── Load Inventory from API ────────────────────────────────────

async function loadInventory(params = {}) {
  renderLoadingRow();
  try {
    // Merge active filters into query params
    const queryParams = { ...params };
    if (activeFilters.material) queryParams.material = activeFilters.material;
    if (activeFilters.zone)     queryParams.zone     = activeFilters.zone;
    const search = document.getElementById("searchInput")?.value.trim();
    if (search) queryParams.search = search;

    let items = await fetchInventory(queryParams);

    // Client-side status filter (not in DB)
    if (activeFilters.status === "instock") items = items.filter(i => i.qty > 0 && i.qty >= i.min_qty);
    if (activeFilters.status === "low")     items = items.filter(i => i.qty > 0 && i.qty < i.min_qty);
    if (activeFilters.status === "out")     items = items.filter(i => i.qty <= 0);

    // Client-side sort
    if (currentSort.col) items = sortItems(items, currentSort.col, currentSort.dir);

    renderTable(items);
    updateSearchCount(items.length);
  } catch (err) {
    showToast("Failed to load inventory: " + err.message, "danger");
    console.error(err);
  }
}

function updateSearchCount(shown) {
  const el = document.getElementById("search-count");
  if (!el) return;
  el.textContent = ""; // Clear by default
}

// ── Search ─────────────────────────────────────────────────────

function initSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;
  input.addEventListener("input", () => loadInventory());
}

// ── Filters ────────────────────────────────────────────────────

function setStatusFilter(value, btn) {
  activeFilters.status = value;
  btn.closest(".filter-pills").querySelectorAll(".filter-pill")
    .forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  loadInventory();
}

function applyDropdownFilters() {
  activeFilters.material = document.getElementById("materialFilter")?.value || "";
  activeFilters.zone     = document.getElementById("zoneFilter")?.value     || "";
  loadInventory();
}

// ── Sorting ────────────────────────────────────────────────────

function initSort() {
  document.querySelectorAll("th.sortable").forEach(th => {
    th.addEventListener("click", function () {
      const col = this.dataset.col;
      if (currentSort.col === col) {
        currentSort.dir = currentSort.dir === "asc" ? "desc" : "asc";
      } else {
        currentSort.col = col;
        currentSort.dir = "asc";
      }
      document.querySelectorAll("th.sortable").forEach(t => t.classList.remove("sort-asc","sort-desc"));
      this.classList.add("sort-" + currentSort.dir);
      loadInventory();
    });
  });
}

function sortItems(items, col, dir) {
  return [...items].sort((a, b) => {
    let va = a[col], vb = b[col];
    if (col === "qty") return dir === "asc" ? va - vb : vb - va;
    va = String(va).toLowerCase();
    vb = String(vb).toLowerCase();
    if (va < vb) return dir === "asc" ? -1 : 1;
    if (va > vb) return dir === "asc" ?  1 : -1;
    return 0;
  });
}
