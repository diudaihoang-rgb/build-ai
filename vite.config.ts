import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Same-origin dev proxies so the browser can reach image APIs without CORS.
    // Real keys are supplied at request time; nothing is stored server-side.
    proxy: {
      "/gapi": {
        target: "https://generativelanguage.googleapis.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/gapi/, ""),
      },
      "/oai": {
        target: "https://api.openai.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/oai/, ""),
      },
    },
  },
});
