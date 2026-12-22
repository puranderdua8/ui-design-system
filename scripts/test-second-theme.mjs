// Self-test for the theme machinery: a scratch copy of tokens/ gets a second
// theme ("scratch", a copy of Base with a few values changed) and we assert
// that it validates, builds into themes/scratch.{css,json} and passes the
// contrast check. Then broken variants must fail: a theme missing a Base key
// (completeness, D-048), one with an unknown key and one with a low-contrast
// primary colour. A planted default shows themes may omit or override it (D-095).
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTokens } from "./build-tokens.mjs";
import { hexToColor } from "./lib/dtcg.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scripts = join(root, "scripts");

// Runs a script; returns { ok, output }.
const run = (script, ...args) => {
  try {
    const output = execFileSync(
      process.execPath,
      [join(scripts, script), ...args],
      { encoding: "utf8", stdio: "pipe" },
    );
    return { ok: true, output };
  } catch (e) {
    return { ok: false, output: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2));
const pick = (match) => match[1];

// A fresh tokens/ copy with a "scratch" theme registered in the resolver.
function scratchTokens(tmp, name, edit) {
  const dir = join(tmp, name);
  cpSync(join(root, "tokens"), dir, { recursive: true });
  cpSync(join(dir, "themes/base"), join(dir, "themes/scratch"), {
    recursive: true,
  });
  const colorFile = join(dir, "themes/scratch/color.json");
  const color = readJson(colorFile);
  color.color.brand["600"].$value = hexToColor("#1e3a8a");
  edit?.({ dir, color, colorFile });
  writeJson(colorFile, color);
  const resolverFile = join(dir, "resolver.json");
  const resolver = readJson(resolverFile);
  resolver.modifiers.theme.contexts.scratch =
    resolver.modifiers.theme.contexts.base.map((s) => ({
      $ref: s.$ref.replace("themes/base/", "themes/scratch/"),
    }));
  writeJson(resolverFile, resolver);
  return dir;
}

const tmp = mkdtempSync(join(tmpdir(), "ds-theme2-"));
const problems = [];
const expect = (cond, msg) => {
  if (!cond) problems.push(msg);
  else console.log(`ok   ${msg}`);
};
try {
  // 1. A complete second theme validates, builds and passes contrast.
  const good = scratchTokens(tmp, "good");
  const v = run("validate-tokens.mjs", good);
  expect(v.ok, "second theme validates");
  const out = join(tmp, "good-out");
  await buildTokens(out, good);
  expect(
    existsSync(join(out, "themes/base.css")) &&
      existsSync(join(out, "themes/scratch.css")) &&
      existsSync(join(out, "themes/scratch.json")),
    "second theme builds its own css and json next to Base",
  );
  const scratchVars = readJson(join(out, "themes/scratch.json")).vars;
  const baseVars = readJson(join(out, "themes/base.json")).vars;
  expect(
    scratchVars["--ds-color-brand-600"] === "#1e3a8a" &&
      baseVars["--ds-color-brand-600"] !== "#1e3a8a",
    "scratch values differ from Base, Base is untouched",
  );
  expect(
    Object.keys(scratchVars).join() === Object.keys(baseVars).join(),
    "second theme has exactly Base's var names",
  );
  const c = run("contrast.mjs", join(out, "themes/scratch.json"));
  expect(
    c.ok &&
      c.output.includes("[scratch light]") &&
      c.output.includes("[scratch dark]"),
    "second theme is contrast-checked in both modes",
  );

  // The maps hold resolved values, so only this sees a var() with no target.
  const css = readFileSync(join(out, "themes/scratch.css"), "utf8");
  const declared = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map(pick));
  const missing = [...css.matchAll(/var\((--[\w-]+)\)/g)]
    .map(pick)
    .filter((name) => !declared.has(name));
  expect(
    missing.length === 0,
    `every var() in the theme CSS is declared there ${[...new Set(missing)].join(" ")}`,
  );

  // 2. A theme missing a Base key fails validation.
  const incomplete = scratchTokens(tmp, "incomplete", ({ color }) => {
    delete color.color.neutral["900"];
  });
  const m = run("validate-tokens.mjs", incomplete);
  expect(
    !m.ok && m.output.includes("theme scratch is missing color.neutral.900"),
    "a theme missing a Base key fails validation",
  );

  // 3. A low-contrast primary fails the contrast check.
  const low = scratchTokens(tmp, "low", ({ color }) => {
    color.color.brand["600"].$value = hexToColor("#cccccc");
  });
  const lowOut = join(tmp, "low-out");
  await buildTokens(lowOut, low);
  const l = run("contrast.mjs", join(lowOut, "themes/scratch.json"));
  expect(
    !l.ok && l.output.includes("FAIL"),
    "a low-contrast theme fails the contrast check",
  );

  // 4. A key that neither Base nor the defaults have fails validation.
  const unknown = scratchTokens(tmp, "unknown", ({ color }) => {
    color.color.brand["975"] = color.color.brand["900"];
  });
  const u = run("validate-tokens.mjs", unknown);
  expect(
    !u.ok && u.output.includes("theme scratch defines color.brand.975"),
    "a theme with an unknown key fails validation",
  );

  // 5. Defaults (D-095): a theme may leave one out or override it, whole.
  const withDefaults = scratchTokens(tmp, "defaults", ({ dir, color }) => {
    // Added to the real defaults, which the dark mode points at.
    const own = readJson(join(dir, "defaults/tokens.json"));
    writeJson(join(dir, "defaults/tokens.json"), {
      ...own,
      color: {
        ...own.color,
        // Base defines this one too: the layer must still hold the default.
        white: { $value: hexToColor("#fefefe") },
        probe: {
          $value: { ...hexToColor("#112233"), alpha: 0.5 },
        },
      },
      probe: {
        role: {
          $type: "color",
          $value: "{color.probe}",
          $description: "A role added after a theme was written.",
        },
      },
    });
    color.color.probe = { $value: hexToColor("#445566") };
  });
  const d = run("validate-tokens.mjs", withDefaults);
  expect(d.ok, "a theme may override a default, and others may leave it out");
  const defaultsOut = join(tmp, "defaults-out");
  await buildTokens(defaultsOut, withDefaults);
  const mapOf = (name) =>
    readJson(join(defaultsOut, `themes/${name}.json`)).vars;
  expect(
    mapOf("scratch")["--ds-color-probe"] === "#445566" &&
      mapOf("scratch")["--ds-probe-role"] === "#445566",
    "an override replaces the whole default, and the role follows it",
  );
  expect(
    mapOf("base")["--ds-color-probe"] === "rgba(17, 34, 51, 0.5)",
    "a theme without the key gets the default",
  );
  const layer = readFileSync(join(defaultsOut, "defaults.css"), "utf8");
  expect(
    layer.includes("@layer theme.ds-defaults") &&
      layer.includes("--ds-color-probe: rgba(17, 34, 51, 0.5);") &&
      layer.includes("--ds-probe-role: var(--ds-color-probe);") &&
      layer.includes("--ds-color-white: #fefefe;") &&
      mapOf("base")["--ds-color-white"] === "#ffffff" &&
      // Roles refer to theme primitives; the layer declares none of them.
      !layer.includes("--ds-color-brand-600:"),
    "defaults.css holds the defaults and nothing else, in a layer",
  );

  // 6. A default does not excuse an override of another type.
  writeJson(join(withDefaults, "themes/scratch/color.json"), {
    ...readJson(join(withDefaults, "themes/scratch/color.json")),
    color: {
      ...readJson(join(withDefaults, "themes/scratch/color.json")).color,
      probe: { $type: "number", $value: 1 },
    },
  });
  const wrong = run("validate-tokens.mjs", withDefaults);
  expect(
    !wrong.ok &&
      wrong.output.includes("color.probe is number, its default is color"),
    "an override of another type fails validation",
  );

  // Only a default role may follow a role (D-191).
  const chained = scratchTokens(tmp, "chained", ({ dir }) => {
    const file = join(dir, "semantic/color.json");
    const roles = readJson(file);
    roles.text.primary.$value = "{on-raised.text-primary}";
    writeJson(file, roles);
  });
  const ch = run("validate-tokens.mjs", chained);
  expect(
    !ch.ok && ch.output.includes("aliases semantic token on-raised"),
    "a role outside the defaults may not alias a role",
  );

  // 7. Dark mode: a pair that fails only in dark is caught, and a mode may only
  // change roles that exist.
  const dim = scratchTokens(tmp, "dim", ({ dir }) => {
    const file = join(dir, "modes/dark.json");
    const dark = readJson(file);
    dark.text.muted.$value = "{color.neutral.800}";
    writeJson(file, dark);
  });
  const dimOut = join(tmp, "dim-out");
  await buildTokens(dimOut, dim);
  const dm = run("contrast.mjs", join(dimOut, "themes/base.json"));
  expect(
    !dm.ok &&
      dm.output.includes("FAIL [base dark] text-muted") &&
      !dm.output.includes("FAIL [base light]"),
    "a pair that fails only in dark mode fails the contrast check",
  );

  // A field needs a visible boundary: its fill or its outline.
  const faint = scratchTokens(tmp, "faint", ({ dir }) => {
    const file = join(dir, "modes/dark.json");
    const dark = readJson(file);
    dark.input.border.$value = "{color.neutral.700}";
    writeJson(file, dark);
  });
  const faintOut = join(tmp, "faint-out");
  await buildTokens(faintOut, faint);
  const fa = run("contrast.mjs", join(faintOut, "themes/base.json"));
  expect(
    !fa.ok && /FAIL \[base dark\] input-bg .* in brand /.test(fa.output),
    "a field with neither a visible fill nor outline on a band fails",
  );

  // The same for a toggle or radio card, whose outline follows the tone.
  const toggle = scratchTokens(tmp, "toggle", ({ dir }) => {
    const file = join(dir, "modes/dark.json");
    const dark = readJson(file);
    dark["on-brand"] = {
      $type: "color",
      "border-control": { $value: "{color.brand.700}" },
    };
    writeJson(file, dark);
  });
  const toggleOut = join(tmp, "toggle-out");
  await buildTokens(toggleOut, toggle);
  const tg = run("contrast.mjs", join(toggleOut, "themes/base.json"));
  expect(
    !tg.ok && /FAIL \[base dark\] input-bg .* in brand /.test(tg.output),
    "a toggle outline that does not show on a band fails",
  );

  // Chart colours that differ to normal vision and merge without red-green
  // vision: olive #745500 (series 5) and a green of the same lightness.
  const alike = scratchTokens(tmp, "alike", ({ dir }) => {
    const file = join(dir, "defaults/tokens.json");
    const tokens = readJson(file);
    tokens.color.viz.light["6"].$value = {
      colorSpace: "srgb",
      components: [0.2392, 0.4196, 0],
      hex: "#3d6b00",
    };
    writeJson(file, tokens);
  });
  const alikeOut = join(tmp, "alike-out");
  await buildTokens(alikeOut, alike);
  const al = run("contrast.mjs", join(alikeOut, "themes/base.json"));
  expect(
    !al.ok &&
      al.output.includes("ok   [base light] normal vision") &&
      al.output.includes("FAIL [base light] deuteranopia"),
    "look-alike chart colours fail",
  );

  const stray = scratchTokens(tmp, "stray", ({ dir }) => {
    const file = join(dir, "modes/dark.json");
    const dark = readJson(file);
    dark.text.ghost = { $value: "{color.neutral.50}" };
    writeJson(file, dark);
  });
  const s = run("validate-tokens.mjs", stray);
  expect(
    !s.ok && s.output.includes("dark mode changes text.ghost"),
    "a mode that changes an unknown role fails validation",
  );

  // 8. The pre-2025.10 string forms are rejected (D-090).
  const legacy = scratchTokens(tmp, "legacy", ({ color }) => {
    color.color.brand["600"].$value = "#1e3a8a";
  });
  const lg = run("validate-tokens.mjs", legacy);
  expect(
    !lg.ok && lg.output.includes("color.brand.600 has invalid color value"),
    "a colour written as a hex string fails validation",
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (problems.length) {
  console.error(`second-theme test FAILED:\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
console.log("second-theme test: OK");
