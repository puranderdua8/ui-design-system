// The command line (S83, spec 5.2). Run after `pnpm build`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { find, LIMIT, show, token } from "../cli/commands.mjs";
import { catalog } from "../cli/facts.mjs";

const main = fileURLToPath(new URL("../cli/main.mjs", import.meta.url));
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true })));

const app = (dependencies = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "ds-cli-"));
  made.push(dir);
  writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies }));
  return dir;
};
const run = (cwd, ...args) => {
  const { stdout, status } = spawnSync(process.execPath, [main, ...args], {
    cwd,
    encoding: "utf8",
  });
  return {
    status,
    text: stdout.trimEnd(),
    lines: stdout.trimEnd().split("\n"),
  };
};
const components = catalog();
const names = components.map((item) => item.name);

test("no answer is longer than the limit", () => {
  const dir = app();
  const asked = [
    [],
    ["init"],
    ["template"],
    ["tokens"],
    ...Object.keys(token().data).map((group) => ["tokens", group]),
    ["find", "a button form text input card dialog list column status"],
    ...names.flatMap((name) =>
      ["react", "html"].map((f) => ["show", name, "--framework", f]),
    ),
  ];
  for (const args of asked) {
    const { lines, text } = run(dir, ...args);
    assert.ok(text, args.join(" "));
    assert.ok(lines.length <= LIMIT, `${args.join(" ")}: ${lines.length}`);
  }
});

// Said the way a person would, without the component's name.
const SEARCHES = {
  "choose a country from a long list": "Select",
  "ask before deleting a project": "AlertDialog",
  "switch between profile and billing settings": "Tabs",
  "agree to the terms": "Checkbox",
  "pick a volume by dragging": "Slider",
  "show that an order is paid": "Badge",
  "a short explanation when hovering an icon": "Tooltip",
  "the big hero at the top of a landing page": "Banner",
  "products in responsive columns": "Grid",
  "navigation menu beside the main content": "Sidebar",
  "go to another website": "Link",
  "error message under an email box": "Field",
};

test("twelve plain-language searches find the component", () => {
  assert.equal(Object.keys(SEARCHES).length, 12);
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(SEARCHES).map((query) => [
        query,
        find(query, { project: "react" }).data[0]?.name,
      ]),
    ),
    SEARCHES,
  );
});

test("a search that fits nothing says so", () => {
  const { code, data } = find("zebra quantum", { project: "html" });
  assert.equal(code, 1);
  assert.deepEqual(data, []);
});

test("show prints React only where the project has React and ui ships it", () => {
  const react = app({ react: "19.0.0" });
  const html = app();
  const imports = (dir, name) => run(dir, "show", name).text;
  assert.match(
    imports(react, "Badge"),
    /import \{ Badge \} from "@puranderdua\/ui"/,
  );
  assert.match(imports(react, "ds-tooltip"), /<ds-tooltip>/);
  assert.match(
    imports(html, "badge"),
    /import "@puranderdua\/elements\/styles.css"/,
  );
  assert.doesNotMatch(imports(html, "badge"), /badge\.js|@puranderdua\/ui/);
  assert.match(imports(html, "button"), /elements\/button\.js/);
  const dialog = run(html, "show", "alert-dialog");
  assert.equal(dialog.status, 1);
  assert.match(dialog.text, /React component only/);
});

test("every element example uses only tags and attributes that exist", () => {
  const elements = Object.fromEntries(
    components
      .filter((item) => item.element)
      .map((item) => [item.element.tagName, item.element]),
  );
  for (const { element } of components.filter((item) => item.element)) {
    const { example } = element.ds;
    assert.ok(example?.includes(`<${element.tagName}`), element.tagName);
    for (const [, tag, rest] of example.matchAll(/<(ds-[\w-]+)([^>]*)>/g)) {
      const allowed = (elements[tag].attributes ?? []).map((a) => a.name);
      for (const [, attribute] of rest.matchAll(/\s([\w-]+)=/g))
        assert.ok(allowed.includes(attribute), `${tag} ${attribute}`);
    }
    // A type alias would tell the reader nothing.
    for (const { type } of element.attributes ?? [])
      assert.doesNotMatch(type.text, /^Ds/, element.tagName);
  }
  // The React ones are type-checked in packages/ui/src/examples.test.ts.
  for (const { name, react } of components.filter((item) => item.react))
    assert.ok(react.example?.length, name);
});

test("an unknown name is an error with the list", () => {
  const { code, lines } = show("Carousel", { project: "react" });
  assert.equal(code, 1);
  assert.match(lines.join("\n"), /No component "Carousel"/);
});

test("--json is parseable", () => {
  const dir = app();
  for (const args of [
    ["show", "button"],
    ["find", "save a form"],
    ["tokens", "surface"],
    ["template"],
  ])
    assert.ok(JSON.parse(run(dir, ...args, "--json").text), args.join(" "));
});

test("tokens lists roles and never the colour scale", () => {
  assert.match(
    token("surface").lines.join("\n"),
    /--ds-surface-canvas .*Page background/,
  );
  assert.match(token("motion").lines.join("\n"), /--ds-motion-/);
  assert.equal(token("color").code, 1);
  assert.doesNotMatch(Object.keys(token().data).join(" "), /\bcolor\b/);
});

test("init writes one block, keeps the rest and is safe to run twice", () => {
  const dir = app();
  const file = (name) => readFileSync(join(dir, name), "utf8");
  writeFileSync(join(dir, "AGENTS.md"), "# Mine\n\nKeep this.\n");
  assert.equal(run(dir, "init").status, 0);
  const first = [file("AGENTS.md"), file("CLAUDE.md")];
  assert.match(first[0], /^# Mine\n\nKeep this\.\n\n<!-- ds:start -->/);
  assert.match(run(dir, "init").text, /AGENTS.md: up to date/);
  assert.deepEqual([file("AGENTS.md"), file("CLAUDE.md")], first);
  // An old block is replaced in place.
  writeFileSync(
    join(dir, "AGENTS.md"),
    "a\n<!-- ds:start -->\nold\n<!-- ds:end -->\nz\n",
  );
  run(dir, "init");
  assert.match(
    file("AGENTS.md"),
    /^a\n<!-- ds:start -->[\s\S]*<!-- ds:end -->\nz\n$/,
  );
  assert.doesNotMatch(file("AGENTS.md"), /\nold\n/);
});

test("init leaves an importing CLAUDE.md and a broken marker alone", () => {
  const dir = app();
  writeFileSync(join(dir, "CLAUDE.md"), "@AGENTS.md\n");
  writeFileSync(join(dir, "AGENTS.md"), "<!-- ds:start -->\nmine\n");
  const { status } = run(dir, "init");
  assert.equal(status, 1);
  assert.equal(readFileSync(join(dir, "CLAUDE.md"), "utf8"), "@AGENTS.md\n");
  assert.equal(
    readFileSync(join(dir, "AGENTS.md"), "utf8"),
    "<!-- ds:start -->\nmine\n",
  );
});

// npx runs the command through a symlink in node_modules/.bin.
test("runs through a link, as npx does", () => {
  const dir = app();
  const link = join(dir, "elements");
  symlinkSync(main, link);
  const { status, stdout } = spawnSync(process.execPath, [link, "template"], {
    cwd: dir,
    encoding: "utf8",
  });
  assert.equal(status, 0);
  assert.match(stdout, /No templates yet/);
});
