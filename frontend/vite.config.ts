import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

// The browser only talks to Vite (localhost:5173); Vite forwards API and Sanctum calls to Laravel.
// Same origin for the browser = Sanctum's session cookies work without CORS.
// In production the Cloudflare Worker (worker/index.ts) does the same job with the same variable, API_ORIGIN.

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // "" loads every variable of .env, not only VITE_ ones. API_ORIGIN has no VITE_ prefix on purpose:
  // it is used only here, so it never ends up in the JavaScript sent to the browser.
  const env = loadEnv(mode, process.cwd(), "");
  const backend = env.API_ORIGIN || "http://127.0.0.1:8000";

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/api": backend,
        "/sanctum": backend,
      },
    },
  };
});
