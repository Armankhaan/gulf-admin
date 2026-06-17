import axios from "axios";

const API_URL = "https://api.gulfalolaya.com";

export { API_URL };

export const http = axios.create({
  baseURL: import.meta.env.PROD 
    ? API_URL 
    : "/", // proxy handles this in dev
});

export const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  
  if (import.meta.env.PROD) {
    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  }
  
  return path;
};

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
