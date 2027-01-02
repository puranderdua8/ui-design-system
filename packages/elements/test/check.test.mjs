// The checker (S84, spec 5.3). Run after `pnpm build`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkSource } from "../cli/check.mjs";
import { LIMIT } from "../cli/commands.mjs";
import { catalog } from "../cli/facts.mjs";

const components = catalog();
const found = (source, extension) =>
  checkSource(source, extension, components).map(
    ({ line, rule }) => `${line} ${rule}`,
  );

// One planted fault per rule and file type, on line 2.
const FAULTS = {
  "raw-value": {
    ".tsx": 'const a = (\n  <p className="md:hover:bg-red-500">Hi</p>\n);',
    ".html": '<p>Hi</p>\n<p style="color: #b00020">Hi</p>',
  },
  unknown: {
    ".tsx": 'const a = (\n  <ds-badge variant="pink">New</ds-badge>\n);',
    ".html": "<p>Hi</p>\n<ds-carousel></ds-carousel>",
  },
  "raw-element": {
    ".tsx": 'const a = (\n  <button type="button">Save</button>\n);',
    ".html": '<p>Hi</p>\n<button type="button">Save</button>',
  },
  "icon-label": {
    ".tsx":
      'import { X } from "lucide-react";\nconst a = <Button size="sm"><X /></Button>;',
    ".html":
      '<p>Hi</p>\n<ds-button><button><svg aria-hidden="true"></svg></button></ds-button>',
  },
  "layout-animation": {
    ".tsx": 'const a = (\n  <div style={{ transition: "width 1s" }} />\n);',
    ".html": "<style>\n  @keyframes grow { to { height: 10rem } }\n</style>",
  },
  "z-index": {
    ".tsx": "const a = (\n  <div style={{ zIndex: 10 }} />\n);",
    ".html": "<style>\n  .top { z-index: 99 }\n</style>",
  },
};

for (const [rule, files] of Object.entries(FAULTS))
  for (const [extension, source] of Object.entries(files))
    test(`${rule} is caught in ${extension}`, () => {
      assert.deepEqual(found(source, extension), [`2 ${rule}`]);
    });

// Each line is a way to be right.
const CLEAN = {
  ".tsx": `
    import { X } from "lucide-react";
    const a = (
      <>
        <div className="w-[var(--ds-size)] data-[state=open]:p-4 [&_svg]:size-4 z-auto transition-[color,box-shadow]" />
        <div style={{ color: "var(--ds-text-primary)", zIndex: "var(--ds-z)", transition: "opacity 1s" }} />
        <Button aria-label="Close"><X /></Button>
        <Button><X /> Close</Button>
        <Button><X /><span className="sr-only">Close</span></Button>
        <Button>{label}</Button>
        <Button {...props} />
        <Button asChild><a href="/">Home</a></Button>
        <Link href="/"><Logo /></Link>
        <ds-button loading><button type="submit">Save</button></ds-button>
        <ds-input><input id="n" /></ds-input>
        <input type="file" /><input type="color" /><table />
        <ds-stack gap={gap} data-x="1" aria-busy onClick={go} />
        <a href="#add">#add</a>
        <div className="forced-colors:text-[GrayText]" />
      </>
    );`,
  ".html": `<!doctype html>
    <style>
      :root { --ds-action-primary-bg: #112233; }
      #add { color: var(--ds-text-primary); border-top: 1px solid; }
      a:hover { transition: border-top-color 1s, max-width 1s; }
    </style>
    <a href="#feed">Feed</a>
    <label for="i">Name</label>
    <ds-input><input id="i"></ds-input>
    <input type="checkbox"><table></table>
    <ds-button><a href="/x">Read more</a></ds-button>
    <template><ds-badge variant="success">Paid</ds-badge></template>
    <button hidden-from-nobody aria-label="Menu" style="display: none"></button>
  `,
};

test("nothing right is reported", () => {
  assert.deepEqual(found(CLEAN[".tsx"], ".tsx"), []);
  // The last button is raw; its label is fine.
  assert.deepEqual(found(CLEAN[".html"], ".html"), ["13 raw-element"]);
});

test("an exception needs the rule and a reason, on the line above", () => {
  const html = (comment) => `${comment}\n<button>Save</button>`;
  assert.deepEqual(
    found(html("<!-- ds-allow raw-element: a test -->"), ".html"),
    [],
  );
  for (const comment of [
    "<!-- ds-allow raw-element -->",
    "<!-- ds-allow raw-element: -->",
    "<!-- ds-allow z-index: another rule -->",
    "<!-- ds-allow raw-element: too far -->\n",
  ])
    assert.equal(found(html(comment), ".html").length, 1, comment);
  assert.deepEqual(
    found(
      "const a = (\n  <div>\n    {/* ds-allow raw-element: a test */}\n    <button>Save</button>\n  </div>\n);",
      ".tsx",
    ),
    [],
  );
});

test("a file that does not parse is a finding", () => {
  assert.equal(found("const a = <div", ".tsx")[0], "1 parse");
});

const main = fileURLToPath(new URL("../cli/main.mjs", import.meta.url));

test("check walks folders, exits 1 and stays short", () => {
  const dir = mkdtempSync(join(tmpdir(), "ds-check-"));
  after(() => rmSync(dir, { recursive: true }));
  const run = (...args) =>
    spawnSync(process.execPath, [main, "check", ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  mkdirSync(join(dir, "src"));
  mkdirSync(join(dir, "node_modules"));
  writeFileSync(join(dir, "node_modules", "a.html"), "<button>x</button>");
  writeFileSync(join(dir, "src", "a.html"), "<p>Fine</p>");
  assert.equal(run().status, 0);
  writeFileSync(
    join(dir, "src", "b.html"),
    "<button>Save</button>\n".repeat(100),
  );
  const { status, stdout } = run("src");
  assert.equal(status, 1);
  const lines = stdout.trimEnd().split("\n");
  assert.equal(lines.length, LIMIT);
  assert.match(lines[0], /^src\/b\.html:1 {2}raw-element .*Fix: /);
  assert.equal(JSON.parse(run("--json").stdout).length, 100);
  assert.equal(run("missing").status, 1);
});
