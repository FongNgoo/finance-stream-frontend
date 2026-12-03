const $ = (id) => document.getElementById(id);
const fmtMoney = (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 0 });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const chart = new Chart($("chart"), {
  data: {
    labels: [],
    datasets: [
      { type: "line", label: "Doanh thu", data: [], borderColor: css("--teal"), backgroundColor: css("--teal"),
        borderWidth: 2, pointRadius: 0, tension: 0.25, yAxisID: "y" },
      { type: "bar", label: "Cảnh báo", data: [], backgroundColor: css("--warn"), yAxisID: "y1", barThickness: 6 },
    ],
  },
  options: {
    responsive: true, maintainAspectRatio: false, animation: false,
    interaction: { mode: "index", intersect: false },
    scales: {
      x: { ticks: { maxTicksLimit: 8, color: css("--muted") }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: css("--muted") }, grid: { color: css("--line") } },
      y1: { beginAtZero: true, position: "right", ticks: { stepSize: 1, color: css("--muted") }, grid: { display: false } },
    },
    plugins: { legend: { labels: { color: css("--ink") } } },
  },
});

function setStatus(ok, text) {
  $("status").className = "status " + (ok ? "ok" : "err");
  $("status-text").textContent = text;
}

function renderKpis(d) {
  $("kpi-rev").textContent = fmtMoney(d.revenue_1m);
  $("kpi-inv").textContent = d.invoices_1m;
  $("kpi-alert").textContent = d.alerts_1m;
  $("kpi-total").textContent = d.invoices_total.toLocaleString("vi-VN");
  $("kpi-ai").textContent = d.ai_service === "online" ? "Đang chạy" : "Mất kết nối";
}

function renderChart(h) {
  chart.data.labels = h.points.map((p) => fmtTime(p.time));
  chart.data.datasets[0].data = h.points.map((p) => p.revenue);
  chart.data.datasets[1].data = h.points.map((p) => p.alerts);
  chart.update();
}

function cell(tr, text, cls) {
  const td = document.createElement("td");
  td.textContent = text;
  if (cls) td.className = cls;
  tr.appendChild(td);
  return td;
}

function renderAlerts({ alerts }) {
  const body = $("alerts");
  body.replaceChildren();
  if (!alerts.length) {
    body.innerHTML = '<tr><td colspan="6" class="empty">Chưa có cảnh báo.</td></tr>';
    return;
  }
  for (const a of alerts) {
    const tr = document.createElement("tr");
    cell(tr, fmtTime(a.timestamp), "mono");
    cell(tr, a.invoice_id, "mono");
    cell(tr, a.customer_id, "mono");
    cell(tr, fmtMoney(a.total), "r");
    const sev = cell(tr, "");
    const badge = document.createElement("span");
    badge.className = "badge " + a.severity;
    badge.textContent = a.severity === "high" ? "Cao" : "Trung bình";
    sev.appendChild(badge);
    const why = cell(tr, "");
    const ul = document.createElement("ul");
    ul.className = "reasons";
    for (const r of a.reasons) {
      const li = document.createElement("li");
      li.textContent = r;
      ul.appendChild(li);
    }
    why.appendChild(ul);
    body.appendChild(tr);
  }
}

let failures = 0;
async function refresh() {
  try {
    const [latest, history, alerts] = await Promise.all([
      api.latest(), api.history(CONFIG.HISTORY_MINUTES), api.alerts(20),
    ]);
    renderKpis(latest); renderChart(history); renderAlerts(alerts);
    failures = 0;
    $("banner").hidden = true;
    setStatus(true, "Trực tiếp · cập nhật " + fmtTime(latest.timestamp));
  } catch (e) {
    failures++;
    setStatus(false, "Mất kết nối backend");
    $("banner").hidden = false;
    $("banner").textContent = failures > 2
      ? "Chưa kết nối được backend. Nếu vừa deploy trên gói miễn phí, backend có thể mất đến một phút để khởi động."
      : "Đang thử kết nối lại…";
  }
}

refresh();
setInterval(refresh, CONFIG.POLL_MS);
