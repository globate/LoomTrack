/* ============================================================
   js/app.js — Main entry point, wires everything together
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
  // Live clock
  updateClock();
  setInterval(updateClock, 1000);

  // Load everything in parallel
  await Promise.all([
    loadInventory(),
    renderStats(),
    initChart(),
  ]);

  // Wire up interactions
  initSearch();
  initSort();
  initAddForm();
  initEditForm();

  console.log("LoomTrack ready.");
});
