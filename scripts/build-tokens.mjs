// Builds generated token output per theme from the DTCG source in tokens/,
// following tokens/resolver.json (theme x mode).
//   <outDir>/themes/<name>.css   light vars on :root and
//                                [data-ds-theme="<name>"], prefix --ds-,
//                                references kept; then the mode switch (see
//                                modeRules)
//   <outDir>/themes/<name>.json  { vars: resolved map, refs: semantic -> primitive,
//                                dark?: { vars, refs } (only what the mode changes) }
//   <outDir>/layers.css          shared stacking scale --ds-layer-* (not per theme)
//   <outDir>/defaults.css        tokens/defaults/ in a low-priority layer
// Each theme's springs become --ds-motion-spring-* (lib/spring.mjs, D-188).
// Each theme file includes the defaults it does not override. A default
// primitive that only a mode uses is with that mode's values, not in light.
// Other shared primitives (breakpoints) are validated, not emitted.
// Usage: node scripts/build-tokens.mjs [outDir]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import StyleDictionary from "style-dictionary";
import { fileHeader, formattedVariables } from "style-dictionary/utils";
import { LETTER_SPACING_PATH, toLegacyValue } from "./lib/dtcg.mjs";
import { loadResolver } from "./lib/resolver.mjs";
import { springTokens } from "./lib/spring.mjs";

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
    return `${await fileHeader({ file })}${options?.selector ?? ":root"} {\n${variables}\n}\n`;
  },
});

// An alias to a shadow is written as the shadow itself (D-059), in the CSS and
// in the map: overriding `shadow.sm` does not move `elevation.raised`.
const references = (token) => token.$type !== "shadow";

// Fully resolved var map (live switching applies it as inline CSS vars), plus
// the alias graph for tooling: semantic var -> the primitive var it points to.
function themeMap(tokens) {
  const vars = {};
  const refs = {};
  for (const t of tokens) {
    vars[`--${t.name}`] = t.$value;
    const m =
      typeof t.original.$value === "string" && ALIAS.exec(t.original.$value);
    if (m && references(t))
      refs[`--${t.name}`] = `--ds-${m[1].replaceAll(".", "-")}`;
  }
  return { vars, refs };
}
const toJson = (map) => `${JSON.stringify(map, null, 2)}\n`;
StyleDictionary.registerFormat({
  name: MAP_FORMAT,
  format: ({ dictionary }) => toJson(themeMap(dictionary.allTokens)),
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

// The `css` group of Style Dictionary 5 also rewrites durations in seconds. The
// published theme files hold them as written (`100ms`), so that one is left out.
const TRANSFORMS = "css-ds";
StyleDictionary.registerTransformGroup({
  name: TRANSFORMS,
  transforms: StyleDictionary.hooks.transformGroups.css.filter(
    (name) => name !== "time/seconds",
  ),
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
    else if (!("$value" in child)) {
      // A group left empty is dropped: it would still set the order of the
      // output, and so reorder light declarations.
      const group = prune(child, taken, p);
      if (tokenPaths(group).length) out[key] = group;
    } else if (!taken.has(p.join("."))) out[key] = child;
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

const readTree = (files) => files.map(readJson).reduce(mergeTrees, {});

// Primitives in the defaults that a mode points at and no light role does. They
// stay out of the light output, which they would change without any use.
function modeOnlyDefaults(defaults, semantic, modes) {
  const targets = (tree) =>
    new Set(
      tokenPaths(tree).map((path) => {
        const token = path.split(".").reduce((node, key) => node[key], tree);
        return ALIAS.exec(token.$value)?.[1];
      }),
    );
  const light = targets(mergeTrees(readTree(semantic), defaults));
  const dark = targets(readTree(Object.values(modes).flat()));
  return new Set(
    tokenPaths(defaults).filter((p) => dark.has(p) && !light.has(p)),
  );
}

// Resolves merged token trees and returns the tokens `keep` accepts, with the
// dictionary their references point into.
async function resolveTokens(trees, keep) {
  const sd = new StyleDictionary({
    usesDtcg: true,
    preprocessors: [PREPROCESSOR],
    tokens: trees.reduce(mergeTrees, {}),
    expand: { include: ["typography"] },
    // Silences the note that a reference's target is not written: it is in
    // the light block of the theme file.
    log: { verbosity: "silent", warnings: "disabled" },
    platforms: { css: { prefix: "ds", transformGroup: TRANSFORMS } },
  });
  const dictionary = await sd.getPlatformTokens("css");
  return { dictionary, tokens: dictionary.allTokens.filter(keep) };
}

const declarations = ({ dictionary, tokens }) =>
  formattedVariables({
    format: "css",
    dictionary: { ...dictionary, allTokens: tokens },
    outputReferences: references,
    usesDtcg: true,
  });

// How a theme and a mode meet on any element, nested in any order. A theme
// element holds both values of every role dark changes (`--_ds-light-*` and
// `--_ds-dark-*`); a mode element only flips two flags. Both inherit, and each
// element with either attribute picks the value again. A flag set to `initial`
// makes var() use its fallback; an empty one makes it vanish. The `--_ds-`
// names are private. `color-scheme` belongs to the mode (D-092).
const flags = (mode, indent = "  ") =>
  [
    `color-scheme: ${mode};`,
    `--_ds-is-light: ${mode === "light" ? "initial" : ""};`,
    `--_ds-is-dark: ${mode === "dark" ? "initial" : ""};`,
  ]
    .map((line) => indent + line)
    .join("\n");

// A `ThemeScope` marks its element with `data-ds-scope` and carries its values
// inline, so a theme file declares none on it: what its `vars` leave out is
// inherited, the app's own `:root` rules included (D-193). `:where` keeps the
// specificity of a plain `[data-ds-theme]`.
const themeElement = (name) =>
  `[data-ds-theme="${name}"]:where(:not([data-ds-scope]))`;

// The root selectors have no specificity, so that with several themes loaded an
// attribute on <html> still beats another file's root values.
const modeRules = ({ theme, roles, followers, values }) => `
:where(:root),
[data-ds-mode="light"] {
${flags("light")}
}

[data-ds-mode="dark"] {
${flags("dark")}
}

[data-ds-mode="system"] {
${flags("light")}
}

@media (prefers-color-scheme: dark) {
  [data-ds-mode="system"] {
${flags("dark", "    ")}
  }
}

:where(:root),
${themeElement(theme)} {
${values}
}

:where(:root),
[data-ds-theme]:where(:not([data-ds-scope="light"])),
[data-ds-mode] {
${roles
  .map(
    (role) =>
      `  --ds-${role}: var(--_ds-is-light, var(--_ds-light-${role})) var(--_ds-is-dark, var(--_ds-dark-${role}));`,
  )
  .join("\n")}
}

:where(:root),
[data-ds-theme],
[data-ds-mode] {
${followers.join("\n")}
}
`;

// Default roles that alias another role instead of a primitive (D-191). They
// need no value per mode or theme: each element with either attribute declares
// them again, so they resolve against the role on that element.
function followerRoles(defaults, semantic) {
  const roles = new Set(tokenPaths(readTree(semantic)));
  return new Map(
    tokenPaths(defaults)
      .map((path) => {
        const { $value } = path.split(".").reduce((n, key) => n[key], defaults);
        return [path, ALIAS.exec($value)?.[1]];
      })
      .filter(([, target]) => roles.has(target)),
  );
}

const cssName = (path) => `--ds-${path.replaceAll(".", "-")}`;

// Appends the mode switch to a built theme and writes what dark changes into
// its json. Everything else is inherited from the light values.
async function writeModes({ name, theme, defaults, only, followers, path }) {
  const names = new Set(tokenPaths(theme.dark));
  // A role that points at a mode role would keep the value computed on the
  // theme's element, so it has to be listed in the mode as well.
  for (const token of tokenPaths(theme.light)) {
    const { $value } = token.split(".").reduce((n, key) => n[key], theme.light);
    if (names.has(ALIAS.exec($value)?.[1]) && !names.has(token))
      throw new Error(`${token} points at a role that dark changes`);
  }
  const base = prune(defaults, theme.overridden);
  const light = await resolveTokens(
    [base, prune(theme.light, new Set())],
    (t) => names.has(t.path.join(".")),
  );
  const dark = await resolveTokens(
    [base, prune(theme.light, names), prune(theme.dark, new Set())],
    // `only`: the default primitives the light block leaves to the modes.
    (t) => names.has(t.path.join(".")) || only.has(t.path.join(".")),
  );
  // The maps hold resolved values, so a follower of a role dark changes is
  // listed in the dark map too.
  const followed = await resolveTokens(
    [base, prune(theme.light, names), prune(theme.dark, new Set())],
    (t) => names.has(followers.get(t.path.join("."))),
  );
  const roles = light.tokens.map((t) => t.name.slice("ds-".length));
  const isRole = new Set(roles);
  const table = (resolved, mode) =>
    declarations(resolved)
      .replace(/ *\/\*\*.*?\*\//g, "")
      .replace(/^ *--ds-([\w-]+):/gm, (line, role) =>
        isRole.has(role) ? `  --_ds-${mode}-${role}:` : line,
      );
  writeFileSync(
    `${path}.css`,
    readFileSync(`${path}.css`, "utf8") +
      modeRules({
        theme: name,
        roles,
        followers: [...followers].map(
          ([role, target]) => `  ${cssName(role)}: var(${cssName(target)});`,
        ),
        values: `${table(light, "light")}\n${table(dark, "dark")}`,
      }),
  );
  const map = readJson(`${path}.json`);
  map.dark = themeMap([...dark.tokens, ...followed.tokens]);
  writeFileSync(`${path}.json`, toJson(map));
}

// Builds every theme in the manifest; returns the output dir and theme names.
export async function buildTokens(
  outDir = DEFAULT_OUT,
  tokensDir = join(root, "tokens"),
) {
  const buildPath = resolve(outDir) + "/";
  const resolver = loadResolver(tokensDir);
  const { themes, semantic, shared, modes } = resolver;
  const defaults = readTree(resolver.defaults);
  const only = modeOnlyDefaults(defaults, semantic, modes);
  const inLight = (t) => !only.has(t.path.join("."));
  for (const [name, sources] of Object.entries(themes)) {
    const overridden = new Set(
      sources.flatMap((file) => tokenPaths(readJson(file))),
    );
    const sd = new StyleDictionary({
      usesDtcg: true,
      preprocessors: [PREPROCESSOR],
      // With the --ds-motion-spring-* curves of this theme's springs (D-188).
      tokens: mergeTrees(
        prune(defaults, new Set([...overridden, ...only])),
        springTokens(readTree([...resolver.defaults, ...sources])),
      ),
      source: [...sources, ...semantic],
      // Typography composites become per-property tokens, e.g.
      // --ds-type-body-font-size.
      expand: { include: ["typography"] },
      log: { verbosity: "silent", warnings: "error" },
      platforms: {
        css: {
          prefix: "ds",
          transformGroup: TRANSFORMS,
          buildPath: buildPath + "themes/",
          files: [
            {
              destination: `${name}.css`,
              format: FORMAT,
              filter: inLight,
              options: {
                outputReferences: references,
                // The page, or any element given this theme (D-092).
                selector: `:where(:root),\n${themeElement(name)}`,
              },
            },
            {
              destination: `${name}.json`,
              format: MAP_FORMAT,
              filter: inLight,
            },
          ],
        },
      },
    });
    await sd.buildAllPlatforms();
    await writeModes({
      name,
      theme: {
        light: readTree([...sources, ...semantic]),
        dark: readTree(modes.dark),
        overridden,
      },
      defaults,
      only,
      followers: followerRoles(defaults, semantic),
      path: `${buildPath}themes/${name}`,
    });
  }
  writeLayers(shared, buildPath);
  await writeDefaults(
    mergeTrees(prune(defaults, only), springTokens(defaults)),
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
    const resolved = await resolveTokens(
      // Merged in this order, so a default's value replaces the theme's.
      [
        ...context.map((file) => prune(readJson(file), names)),
        prune(defaults, new Set()),
      ],
      (t) => isDefault(t, names),
    );
    const variables = declarations(resolved);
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
