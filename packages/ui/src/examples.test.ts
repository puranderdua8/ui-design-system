// The React examples that `elements show` prints (S83) must type-check against
// this package, so the command never teaches a prop that does not exist.
import { join, resolve } from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";
import guidance from "../../elements/guidance/react.json";

const root = resolve(__dirname, "..");
const file = join(root, "src/__examples__.tsx");

// One module for all of them; the imports are the ones the command prints.
const source = () => {
  const examples = Object.entries(guidance).map(
    ([name, { example }]) =>
      `export const ${name}Example = () => (<>\n${example.join("\n")}\n</>);`,
  );
  const used = new Set(
    [...examples.join("\n").matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]),
  );
  return `import { ${[...used].join(", ")} } from "./index";\n${examples.join("\n")}\n`;
};

const diagnose = (code: string) => {
  const { config } = ts.readConfigFile(join(root, "tsconfig.json"), (path) =>
    ts.sys.readFile(path),
  ) as { config: unknown };
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const host = ts.createCompilerHost(options);
  const read = host.getSourceFile.bind(host);
  host.getSourceFile = (name, language, ...rest) =>
    name === file
      ? ts.createSourceFile(name, code, language)
      : read(name, language, ...rest);
  const exists = host.fileExists.bind(host);
  host.fileExists = (name) => name === file || exists(name);
  const program = ts.createProgram([file], options, host);
  return program
    .getSemanticDiagnostics(program.getSourceFile(file))
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));
};

test("every example type-checks", { timeout: 60_000 }, () => {
  expect(diagnose(source())).toEqual([]);
});

test("an invented prop is caught", { timeout: 60_000 }, () => {
  const bad = `import { Button } from "./index";\nexport const A = () => <Button tone="loud">Go</Button>;`;
  expect(diagnose(bad).join()).toContain("tone");
});
