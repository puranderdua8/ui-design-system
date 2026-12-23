// Builds packages/tokens/dist: the committed generated files (scripts/build-tokens.mjs
// writes them) and tokens/contrast-pairs.json. @puranderdua/ui copies from here.
// Files are overwritten in place, so a second run beside a reader is safe.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const generated = join(root, "packages/tokens/src/generated");
const dist = join(root, "packages/tokens/dist");

if (!existsSync(join(generated, "themes"))) {
  console.error("No generated themes; run pnpm tokens:build first.");
  process.exit(1);
}
mkdirSync(dist, { recursive: true });
cpSync(generated, dist, { recursive: true });
cpSync(
  join(root, "tokens/contrast-pairs.json"),
  join(dist, "contrast-pairs.json"),
);
console.log("tokens: dist written");
