// Builds generated token output per theme from the DTCG source in tokens/,
// following tokens/resolver.json (theme x mode light).
//   <outDir>/themes/<name>.css   :root vars, prefix --ds-, references kept
//   <outDir>/themes/<name>.json  { vars: resolved map, refs: semantic -> primitive }
//   <outDir>/layers.css          shared stacking scale --ds-layer-* (not per theme)
//   <outDir>/defaults.css        tokens/defaults/ in a low-priority layer
// Each theme file includes the defaults it does not override.
// Other shared primitives (breakpoints) are validated, not emitted.
// Usage: node scripts/build-tokens.mjs [outDir]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import StyleDictionary from "style-dictionary";
import { fileHeader, formattedVariables } from "style-dictionary/utils";
import { LETTER_SPACING_PATH, toLegacyValue } from "./lib/dtcg.mjs";
import { loadResolver } from "./lib/resolver.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_OUT = join(root, "packages/ui/src/styles/generated");

const FORMAT = "css/variables-ds";
const MAP_FORMAT = "json/theme-map";
const ALIAS = /^\{([^{}]+)\}$/;

// css/variables with two tweaks: expanded typography properties carry no
// comment (they would all repeat the composite's description), and space
// tokens are in numeric order (JS puts "1-5" after "6").
StyleDictionary.registerFormat({
  name: FORMAT,
  format: async ({ dictionary, file, options }) => {
    const spaceKey = (t) =>
      parseFloat(t.path[t.path.length - 1].replace("-", "."));
    const stripped = dictionary.allTokens.map((t) =>
      t.path[0] === "type"
        ? {
            ...t,
            comment: undefined,
            $description: undefined,
            description: undefined,
          }
        : t,
    );
    // Sort only the space tokens, writing them back into their own slots.
    const sortedSpace = stripped
      .filter((t) => t.path[0] === "space")
      .sort((x, y) => spaceKey(x) - spaceKey(y));
    let i = 0;
    const allTokens = stripped.map((t) =>
      t.path[0] === "space" ? sortedSpace[i++] : t,
    );
    const variables = formattedVariables({
      format: "css",
      dictionary: { ...dictionary, allTokens },
      outputReferences: options?.outputReferences,
      usesDtcg: true,
    });
    // color-scheme belongs to the mode, so a dark mode block sets its own (D-092).
    const scheme = options?.colorScheme
      ? `  color-scheme: ${options.colorScheme};\n`
      : "";
    return `${await fileHeader({ file })}${options?.selector ?? ":root"} {\n${scheme}${variables}\n}\n`;
  },
});

// Fully resolved var map (live switching applies it as inline CSS vars), plus
// the alias graph for tooling: semantic var -> the primitive var it points to.
StyleDictionary.registerFormat({
  name: MAP_FORMAT,
  format: ({ dictionary }) => {
    const vars = {};
    const refs = {};
    for (const t of dictionary.allTokens) {
      vars[`--${t.name}`] = t.$value;
      const m =
        typeof t.original.$value === "string" && ALIAS.exec(t.original.$value);
      if (m) refs[`--${t.name}`] = `--ds-${m[1].replaceAll(".", "-")}`;
    }
    return `${JSON.stringify({ vars, refs }, null, 2)}\n`;
  },
});

// The sources hold DTCG 2025.10 values (objects for dimension, duration,
// colour and shadow, D-090). Style Dictionary 4's CSS transforms read the
// string forms, so this preprocessor converts each raw value before any
// transform runs; aliases stay as they are. Letter-spacing numbers become
// `em`, as the generated CSS has always had them.
const PREPROCESSOR = "dtcg-2025-10";
const isNode = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function convert(node, path, inheritedType) {
  const out = {};
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || !isNode(child)) {
      out[key] = child;
      continue;
    }
    const type = child.$type ?? inheritedType;
    if (!("$value" in child)) {
      out[key] = convert(child, [...path, key], type);
      continue;
    }
    const full = [...path, key];
    const token = { ...child };
    const raw = child.$value;
    if (
      type === "number" &&
      LETTER_SPACING_PATH.every((p, i) => full[i] === p) &&
      typeof raw === "number"
    ) {
      token.$type = "dimension";
      token.$value = `${raw}em`;
    } else if (typeof raw !== "string") {
      token.$value = toLegacyValue(type, raw);
    }
    out[key] = token;
  }
  return out;
}
StyleDictionary.registerPreprocessor({
  name: PREPROCESSOR,
  preprocessor: (dictionary) => convert(dictionary, [], undefined),
});

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

// Token paths ("color.brand.600") in a DTCG tree.
const tokenPaths = (node, path = []) =>
  Object.entries(node).flatMap(([key, child]) => {
    if (key.startsWith("$") || !isNode(child)) return [];
    const p = [...path, key];
    return "$value" in child ? [p.join(".")] : tokenPaths(child, p);
  });

// The defaults without the tokens in `taken`. A theme's override must replace
// a default whole: Style Dictionary deep-merges, which would keep parts of the
// default's value (an alpha, a second shadow layer).
function prune(node, taken, path = []) {
  const out = {};
  for (const [key, child] of Object.entries(node)) {
    const p = [...path, key];
    if (key.startsWith("$") || !isNode(child)) out[key] = child;
    else if (!("$value" in child)) out[key] = prune(child, taken, p);
    else if (!taken.has(p.join("."))) out[key] = child;
  }
  return out;
}

// Merges the default files into one tree.
function mergeTrees(into, from) {
  for (const [key, child] of Object.entries(from))
    into[key] =
      isNode(child) && isNode(into[key]) && !("$value" in child)
        ? mergeTrees(into[key], child)
        : child;
  return into;
}

// Builds every theme in the manifest; returns the output dir and theme names.
export async function buildTokens(
  outDir = DEFAULT_OUT,
  tokensDir = join(root, "tokens"),
) {
  const buildPath = resolve(outDir) + "/";
  const resolver = loadResolver(tokensDir);
  const { themes, semantic, shared } = resolver;
  const defaults = resolver.defaults.reduce(
    (tree, file) => mergeTrees(tree, readJson(file)),
    {},
  );
  for (const [name, sources] of Object.entries(themes)) {
    const overridden = new Set(
      sources.flatMap((file) => tokenPaths(readJson(file))),
    );
    const sd = new StyleDictionary({
      usesDtcg: true,
      preprocessors: [PREPROCESSOR],
      tokens: prune(defaults, overridden),
      source: [...sources, ...semantic],
      // Typography composites become per-property tokens, e.g.
      // --ds-type-body-font-size.
      expand: { include: ["typography"] },
      log: { verbosity: "silent", warnings: "error" },
      platforms: {
        css: {
          prefix: "ds",
          transformGroup: "css",
          buildPath: buildPath + "themes/",
          files: [
            {
              destination: `${name}.css`,
              format: FORMAT,
              options: {
                outputReferences: true,
                // The light mode: the page, or any element marked as light (D-092).
                selector: ':root,\n[data-ds-mode="light"]',
                colorScheme: "light",
              },
            },
            { destination: `${name}.json`, format: MAP_FORMAT },
          ],
        },
      },
    });
    await sd.buildAllPlatforms();
  }
  writeLayers(shared, buildPath);
  await writeDefaults(
    defaults,
    [...themes[resolver.defaultTheme], ...semantic],
    buildPath,
  );
  return buildPath;
}

// The defaults alone, as `defaults.css`, for foundations.css. The layer sits
// inside Tailwind's lowest one, so theme files (unlayered) and an app's own
// layers beat it. Only :root: declaring them on a nested element would replace
// values inherited from an override above it. `context` (the default theme and
// the roles) is there so that a role's alias resolves; none of it is written.
async function writeDefaults(defaults, context, buildPath) {
  const names = new Set(tokenPaths(defaults));
  const header =
    "/**\n * Do not edit directly, this file was auto-generated.\n */\n";
  let body = "";
  if (names.size) {
    const sd = new StyleDictionary({
      usesDtcg: true,
      preprocessors: [PREPROCESSOR],
      // Merged here, so a default's value replaces the theme's.
      tokens: [
        ...context.map((file) => prune(readJson(file), names)),
        prune(defaults, new Set()),
      ].reduce(mergeTrees, {}),
      expand: { include: ["typography"] },
      // Silences the note that a role's target is not in this file: it is in
      // the theme file.
      log: { verbosity: "silent", warnings: "disabled" },
      platforms: { css: { prefix: "ds", transformGroup: "css" } },
    });
    const dictionary = await sd.getPlatformTokens("css");
    const own = dictionary.allTokens.filter((t) => isDefault(t, names));
    const variables = formattedVariables({
      format: "css",
      dictionary: { ...dictionary, allTokens: own },
      outputReferences: true,
      usesDtcg: true,
    });
    body = `\n@layer theme.ds-defaults {\n  :root {\n${variables.replace(/^/gm, "  ")}\n  }\n}\n`;
  }
  writeFileSync(join(buildPath, "defaults.css"), header + body);
}

// An expanded typography default is several tokens below the composite's path.
const isDefault = (token, names) =>
  token.path.some((_, i) => names.has(token.path.slice(0, i + 1).join(".")));

// Shared (non-themeable) stacking scale: one `layers.css` with --ds-layer-*.
// foundations.css includes it; themes never carry it (D-075).
function writeLayers(shared, buildPath) {
  const file = shared.find((p) => p.endsWith("layers.json"));
  if (!file) return;
  const { layer } = JSON.parse(readFileSync(file, "utf8"));
  const lines = Object.entries(layer)
    .filter(([key]) => !key.startsWith("$"))
    .map(([key, token]) => `  --ds-layer-${key}: ${token.$value};`);
  mkdirSync(buildPath, { recursive: true });
  writeFileSync(
    join(buildPath, "layers.css"),
    `/**\n * Do not edit directly, this file was auto-generated.\n */\n\n:root {\n${lines.join("\n")}\n}\n`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await buildTokens(process.argv[2]);
  console.log(`tokens:build wrote ${out}`);
}
