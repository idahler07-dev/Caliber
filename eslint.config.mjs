import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "src/generated/**",
      "design/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // src/components/ui is copied from design/components (the design owner's files),
    // so it is not edited here; this rule is the only one the kit trips.
    files: ["src/components/ui/**"],
    rules: { "react/no-unescaped-entities": "off" },
  },
];

export default eslintConfig;
