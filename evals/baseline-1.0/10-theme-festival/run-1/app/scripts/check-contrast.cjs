// Checks the festival colours against the design system's WCAG pairs.
// Run from the project root: node scripts/check-contrast.cjs
const fs = require("fs");
const path = require("path");

const app = path.join(__dirname, "..");
const d = path.join(app, "node_modules/@puranderdua/ui/dist/");
const base = require(d + "themes/base.json");
const spec = require(d + "contrast-pairs.json");
const css = fs.readFileSync(path.join(app, "src/theme.css"), "utf8");
const own = Object.fromEntries(
  [...css.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
);

const hex = (token) => {
  let k = "--ds-" + token.replace(/\./g, "-");
  for (;;) {
    if (own[k]) return own[k];
    const r = base.refs[k];
    if (!r || !r.startsWith("--")) return base.vars[k];
    k = r;
  }
};

const lum = (h) =>
  [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);

let checked = 0;
let failed = 0;
const check = (fg, bg, min, label) => {
  const [x, y] = [lum(fg), lum(bg)].sort((m, n) => n - m);
  const ratio = (x + 0.05) / (y + 0.05);
  checked++;
  if (ratio < min) {
    failed++;
    console.log("FAIL", label, fg, bg, ratio.toFixed(2));
  }
};

for (const p of spec.pairs)
  check(hex(p.fg), hex(p.bg), p.min === "text" ? 4.5 : 3, p.fg + " on " + p.bg);

// The page's own pairs.
for (const k of ["sun", "coral", "mint", "sky"])
  check(own["--fest-ink"], own["--fest-" + k], 4.5, "ink on " + k);
check(own["--fest-sun"], own["--ds-color-brand-600"], 3, "large sun heading on brand");

console.log(checked, "pairs checked,", failed, "failed");
if (failed) process.exitCode = 1;
