// FILE: src/api.js
import axios from "axios";

const api = axios.create({
  // baseURL: "http://localhost:5000/api",
  baseURL: "https://retail-execution-audit-backend.vercel.app/api"
});

// attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jwt");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// example usage
export async function login(email, password) {
  return api.post("/auth/login", { email, password });
}
export async function getTemplates() {
  return api.get("/templates");
}
export default api;
// short: axios instance with jwt
