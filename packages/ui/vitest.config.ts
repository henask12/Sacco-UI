import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { selfAliases } from "./vite.aliases.ts";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: selfAliases },
  test: {
    include: ["src/**/*.test.tsx", "src/**/*.test.ts"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
  },
});
