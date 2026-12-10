import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// The browser only talks to Vite (localhost:5173); Vite forwards API and Sanctum calls to Laravel.
// Same origin for the browser = Sanctum's session cookies work without CORS.
const backend = "http://127.0.0.1:8000";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": backend,
      "/sanctum": backend,
    },
  },
});
