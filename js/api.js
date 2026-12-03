// Mọi lệnh fetch gom một chỗ.
async function getJSON(path, mockFile) {
  const url = CONFIG.USE_MOCK
    ? `mock/${mockFile}`
    : `${CONFIG.API_BASE_URL}${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

const api = {
  latest: () => getJSON("/api/v1/latest", "latest.json"),
  history: (minutes) => getJSON(`/api/v1/history?minutes=${minutes}`, "history.json"),
  alerts: (limit = 20) => getJSON(`/api/v1/alerts?limit=${limit}`, "alerts.json"),
};
