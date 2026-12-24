import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Options } from "tsup";

// The esbuild plugin type comes from tsup, so `esbuild` is not a dependency of
// this package (R03).
type Plugin = NonNullable<Options["esbuildPlugins"]>[number];

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "src");
// The flat folders whose files are each their own output file.
const entryDirs = ["components", "wrappers", "wrappers/generated"].map((dir) =>
  resolve(srcDir, dir),
);

// Keeps "use client" working (D-065). A single bundle strips the directive, so
// every component file is its own entry and keeps its own top-level directive.
// This plugin makes every import of a component file external, pointing at
// that component's output file. Without it, `index` (and components that
// import each other, like Input -> Field) would pull the code from a shared
// chunk, skipping the directive, and could even bundle two copies of Field's
// context. Shared code (cn, layout maps) still goes into plain chunks.
const componentsAsExternals: Plugin = {
  name: "components-as-externals",
  setup(build) {
    build.onResolve({ filter: /^(\.\.?\/)|^@\// }, (args) => {
      if (args.kind === "entry-point" || !args.importer) return;
      const target = args.path.startsWith("@/")
        ? resolve(srcDir, args.path.slice(2))
        : resolve(args.resolveDir, args.path);
      if (!entryDirs.includes(dirname(target))) {
        // A file in another subfolder would be bundled into a chunk and lose
        // its "use client" with no error, so refuse it (R14).
        if (entryDirs.some((dir) => target.startsWith(dir + sep)))
          throw new Error(
            `components-as-externals: ${args.path} (imported by ${args.importer}) is inside a subfolder that is not an entry folder (D-065).`,
          );
        return;
      }
      // The output mirrors src/, so the path between sources holds in dist/.
      const path = relative(dirname(args.importer), target);
      return {
        path: `${path.startsWith(".") ? path : `./${path}`}.js`,
        external: true,
      };
    });
  },
};

export default defineConfig({
  // `*.styles.ts` are entries too (H3): plain files, no directive, so the
  // components and `index` import the same server-safe output file.
  entry: [
    "src/index.ts",
    "src/components/*.tsx",
    "src/components/*.styles.ts",
    "!src/components/*.test.tsx",
    "src/wrappers/*.{ts,tsx}",
    "src/wrappers/generated/*.tsx",
    "!src/wrappers/*.test.tsx",
    // The shadow wrappers are not shipped: Lit's server renderer asks for a
    // parse5 with an advisory (GHSA-wp8c-jm64-5g84), so its packages are dev
    // dependencies until it takes parse5 8.1.1 or later (D-202).
    "!src/wrappers/create.ts",
    "!src/wrappers/tooltip.tsx",
    "!src/wrappers/generated/tooltip.tsx",
  ],
  format: ["esm"],
  dts: { entry: ["src/index.ts"] },
  splitting: true,
  clean: true,
  sourcemap: true,
  esbuildPlugins: [componentsAsExternals],
  external: ["react", "react-dom", "react/jsx-runtime", /^@radix-ui\/react-/],
});
