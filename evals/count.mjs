// What can be counted without the S86 checker: raw elements, UI imports and
// props that do not exist on the component they were given to.
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

// HTML tags that @puranderdua/ui 1.0 has a component for.
const REPLACEABLE = new Set([
  "a",
  "button",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "input",
  "label",
  "p",
  "select",
]);
const UNKNOWN_PROP = /Property '[^']+' does not exist on type/g;

const sources = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return path.endsWith(".tsx") ? [path] : [];
  });

const toolResultText = (events) =>
  events
    .filter((event) => event.type === "user")
    .flatMap((event) => [event.message?.content].flat())
    .filter((block) => block?.type === "tool_result")
    .map((block) => JSON.stringify(block.content))
    .join("\n");

export const countApp = (app, typecheckOutput, events) => {
  // The app's own TypeScript: this folder has no dependencies.
  const ts = createRequire(join(app, "package.json"))("typescript");
  const rawElements = {};
  const components = new Set();

  for (const file of sources(join(app, "src"))) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const visit = (node) => {
      if (
        ts.isImportDeclaration(node) &&
        node.moduleSpecifier.text === "@puranderdua/ui"
      ) {
        const named = node.importClause?.namedBindings;
        if (named && ts.isNamedImports(named)) {
          for (const item of named.elements) {
            const name = (item.propertyName ?? item.name).text;
            if (/^[A-Z]/.test(name) && !item.isTypeOnly) components.add(name);
          }
        }
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        if (/^[a-z][a-z0-9-]*$/.test(tag)) {
          rawElements[tag] = (rawElements[tag] ?? 0) + 1;
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }

  const sum = (entries) => entries.reduce((total, [, n]) => total + n, 0);
  const entries = Object.entries(rawElements);
  return {
    rawElements: sum(entries),
    replaceableElements: sum(entries.filter(([tag]) => REPLACEABLE.has(tag))),
    rawElementsByTag: Object.fromEntries(entries.sort()),
    componentsUsed: [...components].sort(),
    // Left in the finished code, and seen by the agent while it worked.
    inventedProps: typecheckOutput.match(UNKNOWN_PROP)?.length ?? 0,
    propErrorsSeen: toolResultText(events).match(UNKNOWN_PROP)?.length ?? 0,
  };
};
