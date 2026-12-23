// Builds packages/elements twice from the same source (spec 2.4, 2.5):
//   <out>/native/  what tsc emits, with `import … with { type: "css" }` kept
//                  and the stylesheets beside it
//   <out>/         the default: the same files with each stylesheet inlined as
//                  a Lit stylesheet, so no app needs a polyfill
// Usage: node scripts/build-elements.mjs [srcDir outDir]
// The defaults are packages/elements/src and dist; the browser test builds its
// sample element with the same function.
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = join(root, "packages/elements");

const list = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => join(d.parentPath, d.name));

function compile(srcDir, outDir) {
  const sources = list(srcDir).filter((f) => f.endsWith(".ts"));
  const program = ts.createProgram(
    [...new Set([...sources, join(pkg, "src/css.d.ts")])],
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
      strict: true,
      verbatimModuleSyntax: true,
      skipLibCheck: true,
      types: [],
      declaration: true,
      rootDir: srcDir,
      outDir,
    },
  );
  const { diagnostics } = program.emit();
  const errors = [...ts.getPreEmitDiagnostics(program), ...diagnostics];
  if (errors.length)
    throw new Error(
      ts.formatDiagnostics(errors, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => root,
        getNewLine: () => "\n",
      }),
    );
}

// Replaces `import x from "./y.css" with { type: "css" }` with the CSS text.
export function inlineCss(code, file, readCss) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const edits = [];
  for (const node of source.statements) {
    const from = node.moduleSpecifier?.text;
    if (!from?.endsWith(".css")) continue;
    const name = ts.isImportDeclaration(node) && node.importClause?.name?.text;
    if (!name || node.importClause.namedBindings)
      throw new Error(`${file}: only a default import of ${from} is supported`);
    edits.push({
      start: node.getStart(),
      end: node.getEnd(),
      text: `const ${name} = __dsCss(${JSON.stringify(readCss(from))});`,
    });
  }
  if (!edits.length) return code;
  for (const { start, end, text } of edits.reverse())
    code = code.slice(0, start) + text + code.slice(end);
  return `import { unsafeCSS as __dsCss } from "lit";\n${code}`;
}

export function buildElements(
  srcDir = join(pkg, "src"),
  outDir = join(pkg, "dist"),
) {
  const native = join(outDir, "native");
  rmSync(outDir, { recursive: true, force: true });
  compile(srcDir, native);
  for (const css of list(srcDir).filter((f) => f.endsWith(".css"))) {
    const to = join(native, relative(srcDir, css));
    mkdirSync(dirname(to), { recursive: true });
    cpSync(css, to);
  }
  for (const file of list(native).filter((f) => !f.endsWith(".css"))) {
    const to = join(outDir, relative(native, file));
    mkdirSync(dirname(to), { recursive: true });
    const code = readFileSync(file, "utf8");
    writeFileSync(
      to,
      file.endsWith(".js")
        ? inlineCss(code, file, (from) =>
            readFileSync(resolve(dirname(file), from), "utf8"),
          )
        : code,
    );
  }
  // `<name>.global.css` styles the page, not a shadow root: enhancers and the
  // `:not(:defined)` rules. One file for an app to load.
  writeFileSync(
    join(outDir, "styles.css"),
    list(srcDir)
      .filter((f) => f.endsWith(".global.css"))
      .sort()
      .map((f) => readFileSync(f, "utf8"))
      .join("\n"),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [src, out] = process.argv.slice(2);
  buildElements(src && resolve(src), out && resolve(out));
  console.log("elements: dist and dist/native written");
}
