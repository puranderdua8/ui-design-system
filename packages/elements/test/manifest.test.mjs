// The built package: what the manifest says, and that a server can import it.
// Run after `pnpm build`.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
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

const LINES = ["when", "notWhen", "pairsWith"];
const lacking = (name, guidance) =>
  LINES.filter((key) => !/^[^\n]*\S[^\n]*$/.test(guidance?.[key] ?? "")).map(
    (key) => `${name} lacks ${key}`,
  );

// The lists come from the sources, so a new component cannot be left out.
const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const defined = readdirSync(new URL("../src", import.meta.url))
  .filter((file) => file.endsWith(".ts"))
  .flatMap((file) => [
    ...source(`../src/${file}`).matchAll(/^define\("(ds-[\w-]+)"/gm),
  ])
  .map((match) => match[1]);

// One component per module that `ui` exports values from, named after the
// file: `alert-dialog` is AlertDialog, and its parts need no lines of their own.
// A wrapper around an element is named by what `ui` exports it as.
const index = source("../../ui/src/index.ts");
const components = [
  ...[
    ...index.matchAll(/^export \{[^}]*\} from "\.\/components\/([\w-]+)";/gm),
  ].map((match) =>
    match[1].replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()),
  ),
  ...[
    ...index.matchAll(/^export \{ \w+ as (\w+) \} from "\.\/wrappers\//gm),
  ].map((match) => match[1]),
];

test("every element has its kind and three lines of guidance", () => {
  assert.deepEqual(Object.keys(elements).sort(), defined.sort());
  assert.deepEqual(
    Object.entries(elements).flatMap(([tag, { ds }]) => lacking(tag, ds)),
    [],
  );
  for (const [tag, { ds }] of Object.entries(elements))
    assert.match(ds.kind, /^(style|enhancer|shadow)$/, tag);
});

test("every React component has three lines of guidance", () => {
  assert.doesNotMatch(index, /export \*/, "name each export of ui");
  const guidance = manifest.ds?.react ?? {};
  assert.deepEqual(
    components.flatMap((name) => lacking(name, guidance[name])),
    [],
  );
  // No entry for a component that is gone.
  assert.deepEqual(Object.keys(guidance).sort(), [...components].sort());
});

test("ds-button lists its attributes, properties and slot", () => {
  const button = elements["ds-button"];
  assert.equal(button.ds.kind, "enhancer");
  assert.deepEqual(names(button.attributes), ["variant", "size", "loading"]);
  assert.deepEqual(properties(button).sort(), ["loading", "size", "variant"]);
  assert.deepEqual(names(button.slots), [""]);
});

test("ds-field lists its slots, ds-input its size", () => {
  const field = elements["ds-field"];
  assert.equal(field.ds.kind, "enhancer");
  assert.deepEqual(names(field.slots), ["", "description", "error"]);
  const input = elements["ds-input"];
  assert.equal(input.ds.kind, "enhancer");
  assert.deepEqual(names(input.attributes), ["size"]);
  assert.deepEqual(properties(input), ["size"]);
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

test("the style-only elements list their attributes", () => {
  for (const [tag, expected] of [
    ["ds-badge", ["variant"]],
    ["ds-stack", ["gap", "align"]],
    ["ds-text", ["variant"]],
  ]) {
    assert.equal(elements[tag].ds.kind, "style", tag);
    assert.deepEqual(names(elements[tag].attributes), expected, tag);
    assert.deepEqual(
      properties(elements[tag]).sort(),
      [...expected].sort(),
      tag,
    );
  }
});

test("the attribute types come from the manifest", () => {
  const types = readFileSync(
    new URL("../dist/attributes.d.ts", import.meta.url),
    "utf8",
  );
  for (const tag of Object.keys(elements))
    assert.ok(types.includes(`"${tag}": {`), tag);
  assert.match(types, /"gap"\?: "xs"\|"sm"\|"md"\|"lg"\|"xl";/);
  assert.match(types, /"loading"\?: "";/);
});

test("paths point at published files, and the version matches", async () => {
  for (const { path } of manifest.modules)
    assert.ok(readFileSync(new URL(`../dist/${path}`, import.meta.url)), path);
  const { version } = await import("../dist/internal/version.js");
  assert.equal(version, read("../package.json").version);
});

// A misspelled role is silent in a browser: the colour falls back to the text's.
test("every role the page styles read is declared by the tokens", () => {
  const text = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const tokens = ["layers.css", "themes/base.css"]
    .map((file) => text(`../../tokens/src/generated/${file}`))
    .join("");
  const styles = text("../dist/styles.css");
  const declared = new Set((tokens + styles).match(/--ds-[\w-]+(?=\s*:)/g));
  // A var() with a fallback may name an optional override.
  const read = [...styles.matchAll(/var\(\s*(--ds-[\w-]+)\s*\)/g)];
  const missing = read.map((m) => m[1]).filter((name) => !declared.has(name));
  assert.deepEqual([...new Set(missing)], []);
});

test("the package imports on a server", async () => {
  const { DsButton, DsTooltip } = await import("../dist/index.js");
  assert.ok(DsButton && DsTooltip);
});
