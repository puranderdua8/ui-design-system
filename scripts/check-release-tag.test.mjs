import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(root, "scripts", "check-release-tag.sh");
const guard = (tag, pkg) => spawnSync(script, [tag, pkg], { cwd: root }).status;

const prefixes = { ui: "v", tokens: "tokens-v", elements: "elements-v" };

for (const [name, prefix] of Object.entries(prefixes))
  test(`the guard for ${name}`, () => {
    const pkg = `packages/${name}/package.json`;
    const { version } = JSON.parse(readFileSync(join(root, pkg), "utf8"));
    assert.equal(guard(`${prefix}${version}`, pkg), 0);
    assert.equal(guard(`${prefix}9.9.9`, pkg), 1);
    // The right version under another package's prefix.
    for (const other of Object.values(prefixes))
      if (other !== prefix) assert.equal(guard(`${other}${version}`, pkg), 1);
  });
