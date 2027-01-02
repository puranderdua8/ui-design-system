// Writes packages/ui/src/wrappers/generated/ from the elements manifest. The
// output is committed; CI fails when a build changes it. Needs elements built.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import { readModel } from "./wrappers/model.mjs";
import { reactFiles } from "./wrappers/react.mjs";

const ui = resolve(dirname(fileURLToPath(import.meta.url)), "../packages/ui");
const manifest = JSON.parse(
  readFileSync(
    resolve(ui, "node_modules/@puranderdua/elements/dist/custom-elements.json"),
    "utf8",
  ),
);
const out = resolve(ui, "src/wrappers/generated");

const files = reactFiles(readModel(manifest));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [name, source] of Object.entries(files))
  writeFileSync(
    resolve(out, name),
    await format(source, { parser: "typescript" }),
  );
console.log(`wrappers: ${Object.keys(files).length} files written`);
