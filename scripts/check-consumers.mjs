// The test rig (S78): packs tokens, elements and ui, installs the tarballs into
// every app in consumers/, builds them and runs the Playwright suite.
// Usage: node scripts/check-consumers.mjs [playwright test arguments]
// Env:   REUSE=1 keeps the installed apps and only builds and tests again.
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const consumers = join(root, "consumers");
const tarballs = join(consumers, ".tarballs");
const reuse = process.env.REUSE === "1";
const started = Date.now();

const run = (cwd, command, ...args) => {
  console.log(
    `\n$ (${cwd.slice(root.length + 1) || "."}) ${command} ${args.join(" ")}`,
  );
  const { status } = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
};
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

const apps = readdirSync(consumers)
  .map((name) => join(consumers, name))
  .filter((dir) => existsSync(join(dir, "consumer.json")));

if (!reuse) {
  rmSync(tarballs, { recursive: true, force: true });
  mkdirSync(tarballs);
  // In dependency order: ui copies its theme files from tokens.
  for (const name of ["tokens", "elements", "ui"]) {
    const dir = join(root, "packages", name);
    run(dir, "pnpm", "build");
    run(dir, "pnpm", "pack", "--pack-destination", tarballs);
  }
  run(
    consumers,
    "npm",
    "install",
    "--no-package-lock",
    "--no-audit",
    "--no-fund",
  );
}

const packed = reuse ? [] : readdirSync(tarballs).map((f) => join(tarballs, f));

for (const app of apps) {
  const manifest = json(join(app, "package.json"));
  const uses = (name) => !!manifest.dependencies?.[name];
  if (!reuse) {
    rmSync(join(app, "node_modules"), { recursive: true, force: true });
    // An app without React must not receive ui, which would bring React along.
    const wanted = packed.filter(
      (f) => uses("react") || !f.includes("puranderdua-ui-"),
    );
    run(
      app,
      "npm",
      "install",
      "--no-save",
      "--no-package-lock",
      "--no-audit",
      "--no-fund",
      ...wanted,
    );
    if (!uses("react") && existsSync(join(app, "node_modules/react"))) {
      console.error(`FAIL: ${app} does not list React but has it installed.`);
      process.exit(1);
    }
  }
  if (manifest.scripts.build) run(app, "npm", "run", "build");
  checkCommand(app, uses("react"));
}

// The command line from the packed tarball (S83): the form the docs tell
// people to type, answering for the app's own framework.
function checkCommand(app, react) {
  const expected = [
    [
      ["show", "badge"],
      react
        ? 'import { Badge } from "@puranderdua/ui"'
        : 'import "@puranderdua/elements/styles.css"',
    ],
    [["find", "pick one from a long list"], "Select"],
    [["tokens", "surface"], "--ds-surface-canvas"],
    [["template"], "No templates yet"],
    // S84: the parsers come with the package, and the app has no false alarm.
    [["check"], "No findings in"],
  ];
  for (const [args, text] of expected) {
    const command = ["--no-install", "@puranderdua/elements", ...args];
    const { status, stdout, stderr } = spawnSync("npx", command, {
      cwd: app,
      encoding: "utf8",
    });
    if (status !== 0 || !stdout.includes(text)) {
      console.error(
        `FAIL: ${app}: npx ${command.join(" ")}\n${stdout}${stderr}`,
      );
      process.exit(1);
    }
  }
  console.log(`command line: ${expected.length} answers from ${app}`);
}

run(consumers, "npx", "playwright", "test", ...process.argv.slice(2));
console.log(
  `\ncheck-consumers: PASS in ${Math.round((Date.now() - started) / 1000)} s`,
);
