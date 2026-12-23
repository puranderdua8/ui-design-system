// The core packages hold no framework code (D-170, spec 2.9): tokens and
// elements must not import, type against or depend on a UI framework.
// Usage: node scripts/check-core.mjs [packageDir ...]
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dirs = process.argv.length > 2 ? process.argv.slice(2) : CORE();

function CORE() {
  return ["packages/tokens", "packages/elements"].map((d) => join(root, d));
}

// A framework, its companions and its type packages.
const NAMES = [
  "react",
  "react-dom",
  "next",
  "preact",
  "vue",
  "nuxt",
  "svelte",
  "solid-js",
  "astro",
  "jquery",
  "@lit/react",
  "@lit-labs/ssr-react",
  "@lit-labs/nextjs",
];
const SCOPES = [
  "@angular/",
  "@vue/",
  "@nuxt/",
  "@sveltejs/",
  "@remix-run/",
  "@radix-ui/",
];

// "react/jsx-runtime", "@types/react" and "@angular/core" all count.
const isFramework = (specifier) => {
  const parts = specifier.replace(/^@types\//, "").split("/");
  const name =
    specifier.startsWith("@") && !specifier.startsWith("@types/")
      ? parts.slice(0, 2).join("/")
      : parts[0];
  return NAMES.includes(name) || SCOPES.some((s) => name.startsWith(s));
};

const SKIP = new Set(["node_modules", "dist", ".out", "test-results"]);
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
];

const found = [];
for (const dir of dirs.map((d) => resolve(d))) {
  const report = (file, what) => found.push(`${relative(root, file)}: ${what}`);
  for (const file of files(dir)) {
    if (file === join(dir, "package.json")) {
      const manifest = JSON.parse(readFileSync(file, "utf8"));
      for (const field of DEPENDENCY_FIELDS)
        for (const name of Object.keys(manifest[field] ?? {}))
          if (isFramework(name)) report(file, `${field} has ${name}`);
    } else if (/tsconfig[\w.]*\.json$/.test(file)) {
      const { config } = ts.parseConfigFileTextToJson(
        file,
        readFileSync(file, "utf8"),
      );
      const { types = [], jsxImportSource } = config.compilerOptions ?? {};
      for (const name of [
        ...types,
        ...(jsxImportSource ? [jsxImportSource] : []),
      ])
        if (isFramework(name)) report(file, `compiler types ${name}`);
    } else if (/\.(c|m)?(t|j)sx?$/.test(file)) {
      // Static, dynamic and type imports, require() and type references.
      const info = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
      for (const { fileName } of [
        ...info.importedFiles,
        ...info.typeReferenceDirectives,
      ])
        if (isFramework(fileName)) report(file, `imports ${fileName}`);
    }
  }
}

if (found.length) {
  console.error(`check-core: framework code in a core package (D-170):`);
  for (const line of found) console.error(`  ${line}`);
  process.exit(1);
}
console.log("check-core: no framework import, type or dependency");
