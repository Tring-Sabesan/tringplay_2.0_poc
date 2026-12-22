import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  { settings: { next: { rootDir: "apps/web" } } },
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "import/order": [
        "error",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"], "type"],
          pathGroups: [
            { pattern: "@/**", group: "internal" },
            { pattern: "@tringplay/**", group: "internal" },
            { pattern: "@clients/**", group: "internal" },
          ],
          pathGroupsExcludedImportTypes: ["builtin", "external"],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
      // Architecture guards: one alias convention, and no custom backend.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "Use the @/ path alias instead of parent-relative imports.",
            },
          ],
          paths: [
            {
              name: "next/server",
              message:
                "TringPlay has no custom backend. Do not add Route Handlers, middleware backends or server request logic.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    "**/.next/**",
    "**/.turbo/**",
    "**/node_modules/**",
    "**/out/**",
    "**/build/**",
    "**/next-env.d.ts",
    "config/generated/**",
    "apps/studio/**",
  ]),
]);

export default eslintConfig;
