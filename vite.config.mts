import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "build",
  },
  test: {
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "coverage",
      include: ["src/**/*.{ts,tsx}", "lib/**/*.js"],
      exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/vite-env.d.ts", "lib/**/*.test.js"],
    },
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
  preview: {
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
