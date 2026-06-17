/* ============================================================
   js/render.js — All DOM rendering functions
   ============================================================ */

function renderTable(items) {
  const tbody  = document.getElementById("inventoryTable");
  const empty  = document.getElementById("emptyState");
  const count  = document.getElementById("record-count");
  if (!tbody) return;

  if (count) count.textContent = items.length + " records";

  if (!items.length) {
    tbody.innerHTML = "";
    if (empty) empty.style.display = "";
    return;
  }
  if (empty) empty.style.display = "none";

  tbody.innerHTML = items.map(item => {
    const status = item.status || getStatus(item.qty, item.min_qty);
    return `
      <tr class="${getRowClass(status)}" data-id="${item.id}">
        <td><span class="cell-id">${item.id}</span></td>
        <td><span class="cell-material">${item.material}</span></td>
        <td><span class="cell-dim">${item.dimensions}</span></td>
        <td class="cell-qty">${item.qty}<span class="qty-min">/ ${item.min_qty}</span></td>
        <td><span class="zone-tag">${item.zone}</span></td>
        <td><span class="supplier-name" title="${item.supplier}">${item.supplier}</span></td>
        <td><span class="status-badge ${getBadgeClass(status)}">${status}</span></td>
        <td>
          <div class="action-group">
            <button class="btn-edit"   onclick="openEditModal('${item.id}')">Edit</button>
            <button class="btn-delete" onclick="handleDelete('${item.id}')">Delete</button>
          </div>
        </td>
      </tr>`;
  }).join("");
}

async function renderStats() {
  try {
    const stats = await fetchStats();
    setText("stat-total", stats.total);
    setText("stat-rolls", stats.totalRolls.toLocaleString());
    setText("stat-low",   stats.lowStock);
    setText("stat-out",   stats.outOfStock);
  } catch(e) {
    console.error("Stats error:", e);
  }
}

function renderLoadingRow() {
  const tbody = document.getElementById("inventoryTable");
  if (tbody) tbody.innerHTML = `<tr class="loading-row"><td colspan="8"><span class="spinner"></span> Loading inventory...</td></tr>`;
}

async function refreshAll() {
  await Promise.all([
    loadInventory(),
    renderStats(),
  ]);
  if (typeof updateChart === "function") updateChart();
}
