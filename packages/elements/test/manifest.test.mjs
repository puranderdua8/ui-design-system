// The built package: what the manifest says, and that a server can import it.
// Run after `pnpm build`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const manifest = read("../dist/custom-elements.json");
const elements = Object.fromEntries(
  manifest.modules
    .flatMap((m) => m.declarations)
    .filter((d) => d.tagName)
    .map((d) => [d.tagName, d]),
);
const names = (list = []) => list.map((item) => item.name ?? "");
const properties = (element) =>
  names(element.members.filter((m) => m.kind === "field" && !m.static));

test("every element has its kind and three lines of guidance", () => {
  assert.deepEqual(Object.keys(elements).sort(), ["ds-button", "ds-tooltip"]);
  for (const [tag, { ds }] of Object.entries(elements)) {
    assert.match(ds.kind, /^(style|enhancer|shadow)$/, tag);
    for (const key of ["when", "notWhen", "pairsWith"])
      assert.ok(ds[key], `${tag} lacks ${key}`);
  }
});

test("ds-button lists its attributes, properties and slot", () => {
  const button = elements["ds-button"];
  assert.equal(button.ds.kind, "enhancer");
  assert.deepEqual(names(button.attributes), ["variant", "size", "loading"]);
  assert.deepEqual(properties(button).sort(), ["loading", "size", "variant"]);
  assert.deepEqual(names(button.slots), [""]);
});

test("ds-tooltip lists attributes, properties, events, slots and parts", () => {
  const tooltip = elements["ds-tooltip"];
  assert.equal(tooltip.ds.kind, "shadow");
  assert.deepEqual(names(tooltip.attributes).sort(), ["open", "placement"]);
  assert.deepEqual(properties(tooltip).sort(), ["open", "placement"]);
  assert.deepEqual(names(tooltip.events).sort(), ["ds-close", "ds-open"]);
  assert.deepEqual(names(tooltip.slots), ["", "content"]);
  assert.deepEqual(names(tooltip.cssParts), ["tooltip"]);
});

test("paths point at published files, and the version matches", async () => {
  for (const { path } of manifest.modules)
    assert.ok(readFileSync(new URL(`../dist/${path}`, import.meta.url)), path);
  const { version } = await import("../dist/internal/version.js");
  assert.equal(version, read("../package.json").version);
});

test("the package imports on a server", async () => {
  const { DsButton, DsTooltip } = await import("../dist/index.js");
  assert.ok(DsButton && DsTooltip);
});
