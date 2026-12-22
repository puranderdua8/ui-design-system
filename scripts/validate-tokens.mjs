// Sanity checks for the DTCG token source in tokens/ (or the dir in argv[2]).
// - tokens/resolver.json lists the sources; every token file is listed
// - every token has $value and an (own or inherited) $type
// - primitives hold raw values in the right format for their $type (DTCG 2025.10
//   objects for dimension, duration, colour and shadow)
// - every theme defines exactly Base's themeable keys, with the same types (D-048)
// - a key in tokens/defaults/ is optional in every theme; an override keeps its
//   type. An alias there is a role and follows the semantic rules (D-095)
// - aliases resolve to existing tokens of the matching $type, in every theme
// - semantic tokens alias primitives only (no raw values, no semantic -> semantic),
//   except that a default role may follow an existing role (D-191)
// - semantic tokens carry a $description
// - a mode (tokens/modes/) only re-points existing semantic tokens, keeping their
//   type, at primitives
// - contrast-pairs.json only names semantic colour tokens
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  colorHexMatches,
  isColor,
  isDimension,
  isDuration,
} from "./lib/dtcg.mjs";
import { loadResolver } from "./lib/resolver.mjs";

const root =
  process.argv[2] ??
  join(dirname(fileURLToPath(import.meta.url)), "..", "tokens");
const TYPES = new Set([
  "color",
  "cubicBezier",
  "dimension",
  "duration",
  "fontFamily",
  "fontWeight",
  "number",
  "shadow",
  "typography",
]);
// Type each typography composite property must alias.
const PART_TYPES = {
  fontFamily: "fontFamily",
  fontSize: "dimension",
  fontWeight: "fontWeight",
  lineHeight: "number",
  // A unitless multiple of the font size (the build writes em); 2025.10
  // allows no em dimension.
  letterSpacing: "number",
};
// Raw value formats for primitives: DTCG 2025.10 objects (D-090).
const isColorValue = (v) => isColor(v) && colorHexMatches(v);
const isUnit = (v) => typeof v === "number" && v >= 0 && v <= 1;
// One shadow layer; a token may hold a single layer or an array of layers.
const isShadowLayer = (v) =>
  v !== null &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).sort().join() === "blur,color,offsetX,offsetY,spread" &&
  isColorValue(v.color) &&
  [v.offsetX, v.offsetY, v.blur, v.spread].every(isDimension);
const VALUE_CHECKS = {
  color: isColorValue,
  cubicBezier: (v) =>
    Array.isArray(v) &&
    v.length === 4 &&
    v.every((n) => typeof n === "number" && Number.isFinite(n)) &&
    isUnit(v[0]) &&
    isUnit(v[2]),
  dimension: isDimension,
  duration: isDuration,
  fontWeight: (v) => Number.isInteger(v) && v >= 1 && v <= 1000,
  number: (v) => typeof v === "number" && Number.isFinite(v),
  fontFamily: (v) => typeof v === "string" && v.trim() !== "",
  shadow: (v) =>
    Array.isArray(v)
      ? v.length > 0 && v.every(isShadowLayer)
      : isShadowLayer(v),
};
const FORMAT_HINT = {
  color:
    '{ "colorSpace": "srgb", "components": [r, g, b] (0-1), "alpha"?, "hex"? (#rrggbb matching the components) }',
  cubicBezier: "[x1, y1, x2, y2] with x1 and x2 between 0 and 1",
  dimension: '{ "value": number, "unit": "px" | "rem" }',
  duration: '{ "value": number >= 0, "unit": "ms" | "s" }',
  fontWeight: "an integer 1-1000",
  number: "a finite number",
  fontFamily: "a non-empty font stack",
  shadow:
    "{ color, offsetX, offsetY, blur, spread } (or an array of those) with raw values",
};
const ALIAS = /^\{([^{}]+)\}$/;
// JSON files in tokens/ that are not token sources.
const MANIFESTS = ["resolver.json", "contrast-pairs.json"];

const errors = [];
// Semantic checks repeat per theme; report each distinct problem once.
const fail = (msg) => {
  if (!errors.includes(msg)) errors.push(msg);
};

function collect(files) {
  const tokens = new Map();
  for (const file of files) {
    const where = relative(root, file);
    let json;
    try {
      json = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      fail(`${where}: invalid JSON (${e.message})`);
      continue;
    }
    walk(json, [], undefined, where, tokens);
  }
  return tokens;
}

function walk(node, path, inheritedType, where, tokens) {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (key.includes(".") || key.includes("{") || key.includes("}")) {
      fail(`${where}: invalid key "${key}" (no "." or braces)`);
      continue;
    }
    const p = [...path, key];
    const name = p.join(".");
    if (child === null || typeof child !== "object" || Array.isArray(child)) {
      fail(`${where}: ${name} must be an object`);
      continue;
    }
    const type = child.$type ?? inheritedType;
    if ("$value" in child) {
      if (tokens.has(name)) fail(`${where}: duplicate token ${name}`);
      if (!type) fail(`${where}: ${name} has no $type (own or inherited)`);
      else if (!TYPES.has(type))
        fail(`${where}: ${name} unknown $type "${type}"`);
      tokens.set(name, {
        name,
        type,
        value: child.$value,
        description: child.$description,
        where,
      });
    } else {
      walk(child, p, type, where, tokens);
    }
  }
}

// Returns [{ part, type, value }] for each aliasable/raw leaf of a token.
function leaves(token) {
  if (token.type === "typography") {
    const v = token.value;
    if (v === null || typeof v !== "object" || Array.isArray(v)) {
      fail(`${token.where}: ${token.name} typography $value must be an object`);
      return [];
    }
    const expected = Object.keys(PART_TYPES);
    for (const k of expected)
      if (!(k in v)) fail(`${token.where}: ${token.name} missing "${k}"`);
    for (const k of Object.keys(v))
      if (!expected.includes(k))
        fail(`${token.where}: ${token.name} unknown property "${k}"`);
    return Object.entries(v)
      .filter(([k]) => k in PART_TYPES)
      .map(([part, value]) => ({ part, type: PART_TYPES[part], value }));
  }
  return [{ part: null, type: token.type, value: token.value }];
}

let resolver;
try {
  resolver = loadResolver(root);
} catch (e) {
  console.error(`validate-tokens: ${e.message}`);
  process.exit(1);
}

// Every .json under tokens/ (except the manifest) must be reachable from it.
const listed = new Set([
  ...resolver.shared,
  ...resolver.defaults,
  ...resolver.semantic,
  ...Object.values(resolver.themes).flat(),
  ...Object.values(resolver.modes).flat(),
]);
const onDisk = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith(".json") && !MANIFESTS.includes(f))
  .map((f) => join(root, f));
for (const f of onDisk)
  if (!listed.has(f))
    fail(`${relative(root, f)} is not listed in resolver.json`);
for (const f of listed)
  if (!onDisk.includes(f))
    fail(`resolver.json lists missing file ${relative(root, f)}`);

const shared = collect(resolver.shared);
const semantic = collect(resolver.semantic);
// Defaults: raw values are primitives, aliases are roles.
const defaults = new Map();
for (const [name, token] of collect(resolver.defaults)) {
  if (shared.has(name))
    fail(`default ${name} also exists in shared primitives`);
  if (semantic.has(name)) fail(`default ${name} also exists in semantic`);
  if (leaves(token).some(({ value }) => ALIAS.test(value)))
    semantic.set(name, token);
  else defaults.set(name, token);
}
// A default role may follow an existing role (D-191), so that an app which
// overrides that role keeps reaching the new one. One step only.
const roleNames = new Set(semantic.keys());
const followers = new Set(
  [...collect(resolver.defaults)]
    .filter(([, token]) =>
      leaves(token).some(({ value }) => roleNames.has(ALIAS.exec(value)?.[1])),
    )
    .map(([name]) => name),
);
const modes = Object.entries(resolver.modes).map(([mode, files]) => [
  mode,
  collect(files),
]);
const themed = Object.fromEntries(
  Object.entries(resolver.themes).map(([name, files]) => [
    name,
    collect(files),
  ]),
);

for (const [name, prims] of Object.entries(themed))
  for (const k of shared.keys())
    if (prims.has(k))
      fail(`theme ${name}: ${k} also exists in shared primitives`);

// Completeness (D-048): same keys and types as Base in every theme, except
// that a key with a default is optional (D-095).
const base = themed[resolver.defaultTheme];
for (const [name, prims] of Object.entries(themed)) {
  for (const [k, t] of prims)
    if (defaults.has(k) && defaults.get(k).type !== t.type)
      fail(
        `theme ${name}: ${k} is ${t.type}, its default is ${defaults.get(k).type}`,
      );
  if (name === resolver.defaultTheme) continue;
  for (const [k, t] of base) {
    if (defaults.has(k)) continue;
    if (!prims.has(k))
      fail(
        `theme ${name} is missing ${k} (defined in ${resolver.defaultTheme})`,
      );
    else if (prims.get(k).type !== t.type)
      fail(
        `theme ${name}: ${k} is ${prims.get(k).type}, ${resolver.defaultTheme} has ${t.type}`,
      );
  }
  for (const k of prims.keys())
    if (!base.has(k) && !defaults.has(k))
      fail(
        `theme ${name} defines ${k}, which neither ${resolver.defaultTheme} nor the defaults do`,
      );
}

for (const [themeName, themePrims] of Object.entries(themed)) {
  const primitives = new Map([...shared, ...defaults, ...themePrims]);
  for (const token of primitives.values()) checkPrimitive(token);
  const where = Object.keys(themed).length > 1 ? ` (theme ${themeName})` : "";
  for (const name of semantic.keys())
    if (primitives.has(name))
      fail(`token ${name} exists in both primitives and semantic${where}`);
  for (const token of semantic.values())
    checkSemantic(token, primitives, where);
  // A mode re-points roles that exist, at primitives of every theme.
  for (const [mode, roles] of modes)
    for (const token of roles.values()) {
      const role = semantic.get(token.name);
      if (!role)
        fail(
          `${token.where}: ${mode} mode changes ${token.name}, which is not a semantic token`,
        );
      else if (role.type !== token.type)
        fail(
          `${token.where}: ${token.name} is ${token.type} in ${mode} mode, ${role.type} in light`,
        );
      else checkAlias(token, primitives, where);
    }
}

// contrast-pairs.json: every fg/bg is an existing semantic colour token.
// Also the tone matrix: contexts (surface + role replacements), roles, and
// exclusions with a reason.
try {
  const { pairs, contexts, roles, scopedRoles, exclusions, distinct } =
    JSON.parse(readFileSync(join(root, "contrast-pairs.json"), "utf8"));
  const colour = (name, where) => {
    if (semantic.get(name)?.type !== "color")
      fail(
        `contrast-pairs.json: ${where} ${name} is not a semantic colour token`,
      );
  };
  const minOk = (min, where) => {
    if (min !== "text" && min !== "ui")
      fail(`contrast-pairs.json: ${where} has min "${min}"`);
  };
  if (!Array.isArray(pairs) || !pairs.length)
    fail("contrast-pairs.json: needs a non-empty pairs array");
  for (const { fg, bg, min } of pairs ?? []) {
    colour(fg, "pair fg");
    colour(bg, "pair bg");
    minOk(min, `${fg} on ${bg}`);
  }

  const isObject = (v) =>
    v !== null && typeof v === "object" && !Array.isArray(v);
  if (!isObject(contexts) || !Object.keys(contexts).length)
    fail("contrast-pairs.json: needs a non-empty contexts object");
  if (!Array.isArray(roles) || !roles.length)
    fail("contrast-pairs.json: needs a non-empty roles array");
  if (distinct) {
    for (const name of distinct.tokens ?? []) colour(name, "distinct token");
    if (!(distinct.tokens?.length > 1) || !(distinct.min > 0))
      fail("contrast-pairs.json: distinct needs two or more tokens and a min");
  }

  const roleNames = new Set();
  // `roles` is what a 1.0.x reader knows: it checks each on every context.
  for (const { fg, on } of roles ?? [])
    if (on)
      fail(`contrast-pairs.json: role ${fg} has "on": move it to scopedRoles`);
  for (const { fg, on } of scopedRoles ?? [])
    if (!on?.length) fail(`contrast-pairs.json: scoped role ${fg} needs "on"`);
  for (const { fg, bg, or, min, on } of [
    ...(roles ?? []),
    ...(scopedRoles ?? []),
  ]) {
    colour(fg, "role fg");
    for (const context of on ?? [])
      if (!(context in (contexts ?? {})))
        fail(
          `contrast-pairs.json: role ${fg} is on unknown context ${context}`,
        );
    if (or !== undefined) colour(or, "role or");
    if (bg !== undefined) colour(bg, "role bg");
    minOk(min, `role ${fg}`);
    roleNames.add(fg);
    if (bg !== undefined) roleNames.add(bg);
  }
  for (const [name, ctx] of Object.entries(contexts ?? {})) {
    if (!isObject(ctx) || !isObject(ctx.map)) {
      fail(`contrast-pairs.json: context ${name} needs a surface and a map`);
      continue;
    }
    colour(ctx.surface, `context ${name} surface`);
    for (const [role, replacement] of Object.entries(ctx.map)) {
      colour(role, `context ${name} map key`);
      colour(replacement, `context ${name} map value`);
      if (!roleNames.has(role))
        fail(
          `contrast-pairs.json: context ${name} replaces ${role}, which no role uses`,
        );
    }
  }
  const unbound = new Set(
    roles?.filter((r) => r.bg === undefined).map((r) => r.fg),
  );
  for (const { context, fg, reason } of exclusions ?? []) {
    if (!(context in (contexts ?? {})))
      fail(`contrast-pairs.json: exclusion names unknown context ${context}`);
    if (!unbound.has(fg))
      fail(
        `contrast-pairs.json: exclusion ${context}/${fg} must name a role without a bg`,
      );
    if (typeof reason !== "string" || reason.trim() === "")
      fail(`contrast-pairs.json: exclusion ${context}/${fg} needs a reason`);
  }
} catch (e) {
  fail(`contrast-pairs.json: ${e.message}`);
}

function checkPrimitive(token) {
  for (const { part, type, value } of leaves(token)) {
    if (typeof value === "string" && ALIAS.test(value)) {
      fail(
        `${token.where}: primitive ${token.name} must hold a raw value, not an alias`,
      );
      continue;
    }
    const check = VALUE_CHECKS[type];
    if (check && !check(value))
      fail(
        `${token.where}: ${token.name}${part ? `.${part}` : ""} has invalid ${type} value ${JSON.stringify(value)} (expected ${FORMAT_HINT[type]})`,
      );
  }
}

function checkSemantic(token, primitives, where) {
  if (typeof token.description !== "string" || token.description.trim() === "")
    fail(`${token.where}: semantic ${token.name} needs a $description`);
  checkAlias(token, primitives, where);
}

function checkAlias(token, primitives, where) {
  for (const { part, type, value } of leaves(token)) {
    const label = `${token.name}${part ? `.${part}` : ""}`;
    const m = typeof value === "string" ? ALIAS.exec(value) : null;
    if (!m) {
      fail(
        `${token.where}: semantic ${label} must be an alias, got ${JSON.stringify(value)}`,
      );
      continue;
    }
    const target = primitives.get(m[1]);
    const followed = followers.has(token.name) && semantic.get(m[1]);
    if (followed && !followers.has(m[1])) {
      if (type && followed.type !== type)
        fail(
          `${token.where}: ${label} is ${type} but follows ${m[1]} which is ${followed.type}`,
        );
    } else if (semantic.has(m[1]))
      fail(
        `${token.where}: ${label} aliases semantic token ${m[1]} (primitives only)`,
      );
    else if (!target)
      fail(`${token.where}: ${label} aliases missing token ${m[1]}${where}`);
    else if (type && target.type !== type)
      fail(
        `${token.where}: ${label} is ${type} but aliases ${m[1]} which is ${target.type}`,
      );
  }
}

if (errors.length) {
  console.error(`validate-tokens: ${errors.length} problem(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `validate-tokens: OK (${Object.keys(themed).length} theme(s), ${themed[resolver.defaultTheme].size} themeable + ${shared.size} shared primitives, ${defaults.size} default(s), ${semantic.size} semantic)`,
);
