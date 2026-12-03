// Đổi một chỗ duy nhất khi deploy: API_BASE_URL trỏ tới backend Go đã deploy.
const CONFIG = {
  API_BASE_URL: "http://localhost:8000",
  USE_MOCK: false,        // true: đọc JSON trong mock/ (làm frontend khi backend chưa chạy)
  POLL_MS: 2000,
  HISTORY_MINUTES: 10,
};
