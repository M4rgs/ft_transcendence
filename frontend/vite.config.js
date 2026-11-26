
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  envDir: "../",

  server: {
    allowedHosts: true,
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: "http://gateway:8080",
        changeOrigin: true,
      },
      "/ws-chat": {
      target: "ws://gateway:8080",
      ws: true,
      changeOrigin: true,
    },
    },
  },
});
