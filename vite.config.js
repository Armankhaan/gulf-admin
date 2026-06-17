import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // proxy: {
    //   "/api": "http://localhost:4000",
    //   "/storage": "http://localhost:4000",
    //   "/sitemap.xml": "http://localhost:4000",
    //   "/robots.txt": "http://localhost:4000",
    proxy: {
      "/api": { target: "https://api.gulfalolaya.com", changeOrigin: true },
      "/storage": { target: "https://api.gulfalolaya.com", changeOrigin: true },
      "/sitemap.xml": { target: "https://api.gulfalolaya.com", changeOrigin: true },
      "/robots.txt": { target: "https://api.gulfalolaya.com", changeOrigin: true },
    },
  },
});
