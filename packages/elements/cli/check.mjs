// `check [paths]`: files in, findings out. A new file type is one more reader.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { LIMIT } from "./commands.mjs";
import { catalog } from "./facts.mjs";
import { readHtml } from "./read-html.mjs";
import { readJsx } from "./read-jsx.mjs";
import { apply } from "./rules.mjs";

const READERS = {
  ".jsx": { read: readJsx, jsx: true },
  ".tsx": { read: readJsx, jsx: true },
  ".js": { read: readJsx, jsx: true },
  ".html": { read: readHtml },
  ".htm": { read: readHtml },
};
// Built or fetched, never written by hand.
const SKIP = /^(node_modules|dist|build|out|coverage|generated|test-results)$/;

function* walk(path) {
  if (!statSync(path).isDirectory()) {
    yield path;
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIP.test(entry.name)) continue;
    const child = join(path, entry.name);
    if (entry.isDirectory()) yield* walk(child);
    else if (READERS[extname(entry.name)]) yield child;
  }
}

// `ds-allow <rule>: <reason>` in a comment that ends on the line above.
const ALLOW = /ds-allow\s+([\w-]+):[ \t]*([^\s*-].*)/;

export function checkSource(source, extension, components = catalog()) {
  const reader = READERS[extension];
  let model;
  try {
    model = reader.read(source);
  } catch (error) {
    return [
      {
        line: error.loc?.line ?? 1,
        rule: "parse",
        message: error.message,
        fix: "fix the syntax; nothing else in this file was checked",
      },
    ];
  }
  const allowed = new Set();
  for (const { line, text } of model.comments) {
    const [, rule] = ALLOW.exec(text) ?? [];
    if (rule) allowed.add(`${line + 1}:${rule}`);
  }
  const findings = new Map();
  apply(model, { components, jsx: reader.jsx }, (rule, line, message, fix) => {
    if (!allowed.has(`${line}:${rule}`))
      findings.set(`${line}:${rule}:${message}`, { line, rule, message, fix });
  });
  return [...findings.values()].sort((a, b) => a.line - b.line);
}

export function check(paths, cwd = process.cwd()) {
  const components = catalog();
  const files = new Set();
  for (const path of paths.length ? paths : ["."]) {
    const full = resolve(cwd, path);
    try {
      statSync(full);
    } catch {
      return { code: 1, data: null, lines: [`No file or folder "${path}".`] };
    }
    for (const file of walk(full)) if (READERS[extname(file)]) files.add(file);
  }
  const findings = [...files]
    .sort()
    .flatMap((file) =>
      checkSource(readFileSync(file, "utf8"), extname(file), components).map(
        (finding) => ({ file: relative(cwd, file), ...finding }),
      ),
    );
  const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const summary = findings.length
    ? `${count(findings.length, "finding")} in ${count(files.size, "file")}. An exception, on the line above: ds-allow <rule>: <reason>`
    : `No findings in ${count(files.size, "file")}.`;
  const shown = findings.length > LIMIT - 1 ? LIMIT - 2 : findings.length;
  return {
    code: findings.length ? 1 : 0,
    data: findings,
    lines: [
      ...findings
        .slice(0, shown)
        .map(
          (f) => `${f.file}:${f.line}  ${f.rule}  ${f.message}. Fix: ${f.fix}`,
        ),
      ...(shown < findings.length
        ? [
            `… ${findings.length - shown} more. Check one folder, or use --json.`,
          ]
        : []),
      summary,
    ],
  };
}
