import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".sst/**",
  ]),
  // Seed script is plain CommonJS by convention.
  {
    files: ["prisma/seed.js"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // SST's generated types are loaded via a triple-slash reference.
  {
    files: ["sst.config.ts"],
    rules: { "@typescript-eslint/triple-slash-reference": "off" },
  },
]);

export default eslintConfig;
