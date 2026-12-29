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
    // OpenNext / Wrangler build output, local dev cache and generated types.
    ".open-next/**",
    ".wrangler/**",
    "cloudflare-env.d.ts",
    // Playwright's own generated report/trace viewer and test artifacts.
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
