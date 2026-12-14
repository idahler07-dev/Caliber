import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The kit's components import "@/lib/utils" and "@/lib/caliber-brand" the way
// they will inside the Next.js app; the preview points those at local files.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@/lib/utils": here("./src/lib/utils.ts"),
      "@/lib/caliber-brand": here("../brand/caliber-brand.ts"),
    },
    dedupe: ["react", "react-dom", "motion", "radix-ui"],
  },
  // the app's own postcss.config.mjs sits higher up the tree; the kit uses the Tailwind Vite plugin, not PostCSS
  css: { postcss: { plugins: [] } },
  server: { fs: { allow: [here("..")] } },
});
