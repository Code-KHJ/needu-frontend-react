import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  envDir: "config/local",
  build: { outDir: "dist" },
  test: { include: ["src/**/*.test.ts"], environment: "jsdom" },
});
