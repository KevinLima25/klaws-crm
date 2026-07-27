import { defineConfig } from "vitest/config"
import path from "path"

export default defineConfig({
  test: {
    include: ["tests/**/*.vitest.{ts,tsx}", "src/**/*.vitest.{ts,tsx}"],
    exclude: ["tests/**/*.spec.ts", "node_modules"],
    environment: "node",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
