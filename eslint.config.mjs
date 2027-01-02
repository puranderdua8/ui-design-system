import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Library and Storybook sources get React, hooks and a11y rules. `apps/site`
// gets its own set through `eslint-config-next`.
const reactFiles = [
  "packages/ui/src/**/*.{ts,tsx}",
  "apps/docs/src/**/*.{ts,tsx}",
];
const typedFiles = ["packages/ui/src/**/*.{ts,tsx}"];

/** Scope every config in `configs` to `files`. */
const scoped = (files, configs) =>
  [configs].flat().map((config) => ({ ...config, files }));

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/storybook-static/**",
      "**/generated/**",
      "packages/elements/test/.out/**",
      "**/.next-dev/**",
      "consumers/next/next-env.d.ts",
      ".claude/**",
      "pnpm-lock.yaml",
      // Saved eval output: kept exactly as the run left it (S66).
      "evals/baseline-*/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      "scripts/**/*.mjs",
      "evals/*.mjs",
      "packages/ui/playground/*.mjs",
      "packages/elements/test/*.mjs",
      "packages/elements/cli/*.mjs",
      "consumers/*/*.mjs",
    ],
    languageOptions: {
      globals: {
        URL: "readonly",
        console: "readonly",
        process: "readonly",
        fetch: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
      },
    },
  },

  // React, hooks and a11y (packages/ui/src and apps/docs/src).
  ...scoped(reactFiles, reactHooks.configs.flat.recommended),
  ...scoped(reactFiles, jsxA11y.flatConfigs.strict),
  // Typed linting for the library: type-aware TypeScript and React rules.
  ...scoped(typedFiles, tseslint.configs.recommendedTypeChecked),
  ...scoped(typedFiles, eslintReact.configs["recommended-type-checked"]),
  // Storybook sources: React rules without type information.
  ...scoped(
    ["apps/docs/src/**/*.{ts,tsx}"],
    eslintReact.configs["recommended-typescript"],
  ),
  {
    files: typedFiles,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
);
