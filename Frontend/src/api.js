import axios from "axios";

// In development Vite forwards /api to the Express server. Set VITE_API_URL
// when deploying the frontend separately (for example, https://api.example.com/api).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export default api;
