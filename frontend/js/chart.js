/* ============================================================
   js/chart.js — Chart.js dark-themed visualisations
   ============================================================ */

let inventoryChartInstance = null;
const CHART_COLORS = ["#f0a500","#00b4cc","#22c55e","#f43f5e","#a78bfa","#fb923c","#34d399","#60a5fa"];

async function initChart() {
  const canvas = document.getElementById("inventoryChart");
  if (!canvas) return;

  Chart.defaults.color = "#4e5a6e";
  Chart.defaults.borderColor = "rgba(255,255,255,0.06)";

  const items = await fetchInventory();
  const { labels, values } = buildChartData(items);

  inventoryChartInstance = new Chart(canvas.getContext("2d"), {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Rolls in Stock",
        data: values,
        backgroundColor: CHART_COLORS.map(c => c + "bb"),
        borderColor: CHART_COLORS,
        borderWidth: 1,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#1a2030",
          borderColor: "rgba(255,255,255,0.12)",
          borderWidth: 1,
          titleFont: { family: "'DM Mono', monospace", size: 11 },
          bodyFont:  { family: "'DM Mono', monospace", size: 12 },
          titleColor: "#7d8ca3",
          bodyColor:  "#dde2ee",
          padding: 12,
          callbacks: { label: ctx => `  ${ctx.parsed.y} rolls` }
        }
      },
      scales: {
        y: { beginAtZero: true, grid: { color: "rgba(255,255,255,0.05)" }, ticks: { font: { family: "'DM Mono', monospace", size: 11 }, color: "#4e5a6e" } },
        x: { grid: { display: false }, ticks: { font: { family: "'Inter', sans-serif", size: 11 }, color: "#7d8ca3" } }
      }
    }
  });
}

function buildChartData(items) {
  const groups = {};
  items.forEach(i => { groups[i.material] = (groups[i.material] || 0) + i.qty; });
  return { labels: Object.keys(groups), values: Object.values(groups) };
}

async function updateChart() {
  if (!inventoryChartInstance) return;
  const items = await fetchInventory();
  const { labels, values } = buildChartData(items);
  inventoryChartInstance.data.labels = labels;
  inventoryChartInstance.data.datasets[0].data = values;
  inventoryChartInstance.data.datasets[0].backgroundColor = CHART_COLORS.slice(0, labels.length).map(c => c + "bb");
  inventoryChartInstance.data.datasets[0].borderColor = CHART_COLORS.slice(0, labels.length);
  inventoryChartInstance.update();
}
