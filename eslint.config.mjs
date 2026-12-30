import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { designSystemConfig } from "./eslint.design-system.mjs"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...designSystemConfig,
  // A shared link's picture: its <img> is drawn into a PNG on the server, no browser ever loads it.
  // `tw` there knows no class for objectFit, so the style is inline.
  { files: ["app/api/preview/**"], rules: { "@next/next/no-img-element": "off", "shadcn/no-inline-styles": "off" } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".eve/**",
    ".output/**",
  ]),
]);

export default eslintConfig;
