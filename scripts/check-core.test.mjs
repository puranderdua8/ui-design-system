import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const script = join(dirname(fileURLToPath(import.meta.url)), "check-core.mjs");
const tmp = mkdtempSync(join(tmpdir(), "ds-check-core-"));
after(() => rmSync(tmp, { recursive: true, force: true }));

let count = 0;
function check(files) {
  const dir = join(tmp, String(count++));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
}

test("a clean package passes", () => {
  const result = check({
    "package.json": '{"dependencies":{"lit":"3.3.3"}}',
    "src/a.ts": 'import { html } from "lit";\n// import "react";\n',
  });
  assert.equal(result.status, 0, result.stderr);
});

const faults = {
  "a React import": { "src/a.ts": 'import * as React from "react";' },
  "a type import": { "src/a.ts": 'import type { Ref } from "vue";' },
  "a subpath": { "src/a.js": 'export * from "react/jsx-runtime";' },
  "a dynamic import": { "src/a.ts": 'await import("@angular/core");' },
  "require()": { "src/a.cjs": 'require("svelte");' },
  "a type reference": { "src/a.d.ts": '/// <reference types="react" />' },
  "compiler types": {
    "tsconfig.json": '{"compilerOptions":{"types":["react"]}}',
  },
  "a type package": {
    "package.json": '{"devDependencies":{"@types/react":"1"}}',
  },
  "a peer dependency": {
    "package.json": '{"peerDependencies":{"@lit/react":"1"}}',
  },
};

for (const [name, files] of Object.entries(faults))
  test(`fails on ${name}`, () => {
    const result = check(files);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /check-core: framework code/);
  });
