// Where every answer comes from: the manifest of this package and the token
// files of @puranderdua/tokens (D-196). No network.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const read = (url) => readFileSync(url, "utf8");

const manifest = () =>
  JSON.parse(read(new URL("../dist/custom-elements.json", import.meta.url)));

const pascal = (name) =>
  name.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());

// One entry per component name. `element` is the ds-* declaration, `react` the
// side-file entry that says `ui` ships a React component of that name (D-203).
export function catalog() {
  const data = manifest();
  const entries = new Map();
  const entry = (name) => {
    if (!entries.has(name)) entries.set(name, { name });
    return entries.get(name);
  };
  for (const module of data.modules)
    for (const declaration of module.declarations)
      if (declaration.tagName)
        entry(pascal(declaration.tagName.replace(/^ds-/, ""))).element = {
          ...declaration,
          file: module.path,
        };
  for (const [name, react] of Object.entries(data.ds.react))
    entry(name).react = react;
  return [...entries.values()];
}

// "ds-button", "button" and "Button" are the same; so are "AlertDialog" and
// "alert-dialog".
const plain = (name) =>
  name
    .toLowerCase()
    .replace(/^ds-/, "")
    .replace(/[-_\s]/g, "");

export const lookup = (name) =>
  catalog().find((item) => plain(item.name) === plain(name));

export function tokens() {
  const file = (path) =>
    read(fileURLToPath(import.meta.resolve(`@puranderdua/tokens/${path}`)));
  const { vars } = JSON.parse(file("themes/base.json"));
  const about = {};
  for (const css of [file("defaults.css"), file("themes/base.css")])
    for (const [, name, text] of css.matchAll(
      /(--ds-[\w-]+):[^;\n]*;[ \t]*\/\*\*\s*(.*?)\s*\*\//g,
    ))
      about[name] = text;
  return Object.entries(vars).map(([name, value]) => ({
    name,
    value: String(value),
    about: about[name] ?? "",
  }));
}

// The nearest folder with a package.json, or the one we are in.
export function projectRoot(from = process.cwd()) {
  for (let dir = from; ; dir = dirname(dir)) {
    if (existsSync(join(dir, "package.json"))) return dir;
    if (dirname(dir) === dir) return from;
  }
}

// A framework with its own wrapper is one more line here and one more view.
const FRAMEWORKS = ["react"];

export function framework(root = projectRoot()) {
  const path = join(root, "package.json");
  if (!existsSync(path)) return "html";
  let json;
  try {
    json = JSON.parse(read(path));
  } catch {
    return "html";
  }
  const used = {
    ...json.peerDependencies,
    ...json.devDependencies,
    ...json.dependencies,
  };
  return FRAMEWORKS.find((name) => used[name]) ?? "html";
}
