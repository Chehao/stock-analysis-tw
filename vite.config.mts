import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "build",
  },
  server: {
    port: 3000,
    proxy: {
      "/stock": {
        target: "https://mis.twse.com.tw",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
