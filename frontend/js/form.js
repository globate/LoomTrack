/* ============================================================
   js/form.js — Add / Edit / Delete form handlers
   All writes go through the API (api.js).
   ============================================================ */

// ── Add Stock Form ─────────────────────────────────────────────

function initAddForm() {
  const form = document.getElementById("addStockForm");
  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const fields = {
      material:   document.getElementById("materialSelect"),
      dimensions: document.getElementById("dimensionsSelect"),
      zone:       document.getElementById("zoneSelect"),
      qty:        document.getElementById("quantityInput"),
    };

    // Reset validation
    Object.values(fields).forEach(el => el.classList.remove("is-invalid"));
    let valid = true;

    if (!fields.material.value)   { fields.material.classList.add("is-invalid");   valid = false; }
    if (!fields.dimensions.value) { fields.dimensions.classList.add("is-invalid"); valid = false; }
    if (!fields.zone.value)       { fields.zone.classList.add("is-invalid");       valid = false; }

    const qty = parseInt(fields.qty.value);
    if (!qty || qty < 1 || qty > 9999 || isNaN(qty)) {
      fields.qty.classList.add("is-invalid"); valid = false;
    }

    if (!valid) return;

    const btn = form.querySelector(".btn-save");
    btn.disabled = true;
    btn.textContent = "Saving...";

    try {
      const newItem = await createItem({
        material:   fields.material.value,
        dimensions: fields.dimensions.value,
        zone:       fields.zone.value,
        qty:        qty,
        min_qty:    10,
        supplier:   "Manual Entry",
      });

      bootstrap.Modal.getInstance(document.getElementById("addStockModal"))?.hide();
      form.reset();
      Object.values(fields).forEach(el => el.classList.remove("is-invalid"));

      await Promise.all([loadInventory(), renderStats()]);
      if (typeof updateChart === "function") updateChart();

      showToast(`✓ ${newItem.material} — ${qty} rolls added`, "success");
    } catch (err) {
      showToast("Error: " + err.message, "danger");
    } finally {
      btn.disabled = false;
      btn.textContent = "Save to Inventory";
    }
  });

  // Clear errors when modal closes
  document.getElementById("addStockModal")?.addEventListener("hidden.bs.modal", () => {
    document.getElementById("addStockForm")?.reset();
    document.querySelectorAll("#addStockForm .is-invalid")
      .forEach(el => el.classList.remove("is-invalid"));
  });
}

// ── Edit Modal ─────────────────────────────────────────────────

async function openEditModal(id) {
  try {
    const item = await fetchItemById(id);
    document.getElementById("editItemId").value       = item.id;
    document.getElementById("editMaterial").value     = item.material;
    document.getElementById("editDimensions").value   = item.dimensions;
    document.getElementById("editQty").value          = item.qty;
    document.getElementById("editZone").value         = item.zone;
    document.getElementById("editModalLabel").textContent = `Edit #${item.id}`;
    new bootstrap.Modal(document.getElementById("editStockModal")).show();
  } catch (err) {
    showToast("Could not load item: " + err.message, "danger");
  }
}

function initEditForm() {
  const form = document.getElementById("editStockForm");
  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const id  = document.getElementById("editItemId").value;
    const qty = parseInt(document.getElementById("editQty").value);
    const qtyEl = document.getElementById("editQty");
    qtyEl.classList.remove("is-invalid");

    if (isNaN(qty) || qty < 0 || qty > 9999) {
      qtyEl.classList.add("is-invalid"); return;
    }

    const btn = form.querySelector(".btn-save");
    btn.disabled = true;
    btn.textContent = "Updating...";

    try {
      await updateItem(id, {
        dimensions: document.getElementById("editDimensions").value,
        qty:        qty,
        zone:       document.getElementById("editZone").value,
      });

      bootstrap.Modal.getInstance(document.getElementById("editStockModal"))?.hide();
      await Promise.all([loadInventory(), renderStats()]);
      if (typeof updateChart === "function") updateChart();
      showToast(`#${id} updated`, "success");
    } catch (err) {
      showToast("Error: " + err.message, "danger");
    } finally {
      btn.disabled = false;
      btn.textContent = "Update Item";
    }
  });
}

// ── Delete ─────────────────────────────────────────────────────

async function handleDelete(id) {
  if (!confirm(`Delete #${id}? This cannot be undone.`)) return;

  try {
    await deleteItem(id);
    await Promise.all([loadInventory(), renderStats()]);
    if (typeof updateChart === "function") updateChart();
    showToast(`#${id} deleted`, "danger");
  } catch (err) {
    showToast("Error: " + err.message, "danger");
  }
}
