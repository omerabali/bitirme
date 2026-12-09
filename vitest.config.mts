import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => ({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    // .env.local içindeki NEXT_PUBLIC_SUPABASE_* değerleri yetki testlerine verilir
    env: loadEnv(mode, process.cwd(), ""),
    include: ["src/**/*.test.ts", "supabase/tests/**/*.test.ts"],
    testTimeout: 20_000,
  },
}));
