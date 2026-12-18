// Eval runner (spec 5.7). For each prompt in evals/prompts/ it creates a fresh
// Vite + React + Tailwind app with the published package, runs Claude Code
// headless once in it with no extra files, then builds, counts and saves.
//
// Usage: node evals/run.mjs [--only <id,id>] [--runs <n>] [--force]
// Runs that already have a result.json are skipped unless --force is given.
// Every run spends the usage of the logged-in Claude Code account.
import { spawn, spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { countApp } from "./count.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "baseline-1.0");

// Fixed for the baseline: a later comparison (S86) must use the same values.
const MODEL = "claude-sonnet-5-5";
const EFFORT = "medium";
const UI_VERSION = "1.0.1";
const MAX_BUDGET_USD = "5";
const TIMEOUT_MS = 20 * 60 * 1000;

const PACKAGE_JSON = {
  name: "eval-app",
  private: true,
  type: "module",
  scripts: {
    dev: "vite",
    build: "tsc --noEmit && vite build",
  },
  dependencies: {
    "@puranderdua/ui": UI_VERSION,
    react: "19.3.1",
    "react-dom": "19.3.1",
  },
  devDependencies: {
    "@tailwindcss/vite": "4.3.5",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "6.3.1",
    tailwindcss: "4.3.5",
    typescript: "5.9.3",
    vite: "8.4.4",
  },
};

const APP_FILES = {
  "package.json": `${JSON.stringify(PACKAGE_JSON, null, 2)}\n`,
  "tsconfig.json": `${JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["ES2023", "DOM", "DOM.Iterable"],
        module: "ESNext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        types: ["vite/client"],
      },
      include: ["src"],
    },
    null,
    2,
  )}\n`,
  "vite.config.ts": `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
`,
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  "src/main.tsx": `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`,
  "src/App.tsx": `export const App = () => {
  return <main />;
};
`,
  "src/index.css": `@import "tailwindcss";
@import "@puranderdua/ui/foundations.css";
@import "@puranderdua/ui/themes/base.css";
`,
};

const writeFiles = (dir, files) => {
  for (const [path, content] of Object.entries(files)) {
    const file = join(dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
};

// The child is a plain Claude Code run with the user's own login: nothing from
// the session that started this script (model, effort, host auth) carries over.
const childEnv = Object.fromEntries(
  Object.entries(process.env).filter(
    ([key]) => !/^(CLAUDE|ANTHROPIC)/.test(key),
  ),
);

// Bash is sandboxed to the app folder with no network, and the user's documents
// (this repository included) are not readable.
const SETTINGS = JSON.stringify({
  sandbox: {
    enabled: true,
    failIfUnavailable: true,
    autoAllowBashIfSandboxed: true,
    allowUnsandboxedCommands: false,
    filesystem: { denyRead: ["~/Documents"] },
  },
  permissions: { deny: ["Read(~/Documents/**)"] },
});

const CLAUDE_ARGS = [
  "-p",
  "--safe-mode", // no CLAUDE.md, skills, plugins, hooks or MCP servers
  "--model",
  MODEL,
  "--effort",
  EFFORT,
  "--settings",
  SETTINGS,
  "--permission-mode",
  "acceptEdits",
  "--permission-prompts",
  "none",
  "--disallowedTools",
  // No web, and nothing that reaches other sessions or outlives the run.
  "WebFetch,WebSearch,CronCreate,CronDelete,CronList,RemoteTrigger,SendMessage,ListAgents,PushNotification,mcp__claude-code-remote__list_events",
  "--output-format",
  "stream-json",
  "--verbose",
  "--no-session-persistence",
  "--max-budget-usd",
  MAX_BUDGET_USD,
];

const runClaude = (cwd, prompt) =>
  new Promise((resolve, reject) => {
    // Its own process group, so a dev server it leaves behind can be stopped.
    const child = spawn("claude", CLAUDE_ARGS, {
      cwd,
      env: childEnv,
      detached: true,
    });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const stopGroup = () => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // The group has already exited.
      }
    };
    const timer = setTimeout(() => {
      timedOut = true;
      stopGroup();
    }, TIMEOUT_MS);
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("exit", stopGroup);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
    child.stdin.end(prompt);
  });

const build = (app) => {
  // Our own tsconfig and Vite config, so a run cannot relax its own check.
  writeFiles(app, {
    "tsconfig.eval.json": APP_FILES["tsconfig.json"],
    "vite.config.eval.ts": APP_FILES["vite.config.ts"],
  });
  const bin = (name) => join(app, "node_modules/.bin", name);
  const options = { cwd: app, encoding: "utf8", timeout: 5 * 60 * 1000 };
  const tsc = spawnSync(
    bin("tsc"),
    ["--noEmit", "--pretty", "false", "-p", "tsconfig.eval.json"],
    options,
  );
  const vite = spawnSync(
    bin("vite"),
    ["build", "--config", "vite.config.eval.ts"],
    options,
  );
  rmSync(join(app, "tsconfig.eval.json"));
  rmSync(join(app, "vite.config.eval.ts"));
  return {
    typecheck: tsc.status === 0,
    bundle: vite.status === 0,
    builds: tsc.status === 0 && vite.status === 0,
    typecheckOutput: tsc.stdout,
    bundleOutput: vite.status === 0 ? "" : vite.stderr,
  };
};

const SKIP = new Set(["node_modules", "dist", ".git"]);

const runOne = async (id, prompt, number) => {
  const target = join(OUT, id, `run-${number}`);
  const work = realpathSync(mkdtempSync(join(tmpdir(), "ds-eval-")));
  const app = join(work, "app");
  // Saved files must not name this machine.
  const clean = (text) =>
    text
      .replaceAll(app, "<app>")
      .replaceAll(work, "<tmp>")
      .replaceAll(homedir(), "~");
  try {
    writeFiles(app, APP_FILES);
    const install = spawnSync("npm", ["install", "--no-audit", "--no-fund"], {
      cwd: app,
      encoding: "utf8",
    });
    if (install.status !== 0) throw new Error(`npm install: ${install.stderr}`);

    const startedAt = new Date().toISOString();
    const run = await runClaude(app, prompt);
    const events = run.stdout
      .split("\n")
      .filter((line) => line.startsWith("{"))
      .map((line) => JSON.parse(line));
    const result = events.findLast((event) => event.type === "result");
    // No result means the run did not happen (login, usage limit, timeout):
    // save nothing, so the next call tries it again.
    if (!result || (result.is_error && !run.timedOut)) {
      throw new Error(
        clean(
          `claude failed (exit ${run.code}, timed out ${run.timedOut}): ${result?.result ?? run.stderr}`,
        ),
      );
    }

    const built = build(app);
    const usage = result.usage;
    const record = {
      prompt: id,
      run: number,
      startedAt,
      model: MODEL,
      effort: EFFORT,
      ui: UI_VERSION,
      claudeCode: events.find((event) => event.subtype === "init")
        ?.claude_code_version,
      stopped: result.subtype,
      turns: result.num_turns,
      seconds: Math.round(result.duration_ms / 1000),
      tokens: {
        input: usage.input_tokens,
        cacheWrite: usage.cache_creation_input_tokens,
        cacheRead: usage.cache_read_input_tokens,
        output: usage.output_tokens,
        total:
          usage.input_tokens +
          usage.cache_creation_input_tokens +
          usage.cache_read_input_tokens +
          usage.output_tokens,
      },
      costUsd: result.total_cost_usd,
      permissionDenials: result.permission_denials?.length ?? 0,
      builds: built.builds,
      typecheck: built.typecheck,
      bundle: built.bundle,
      ...countApp(app, built.typecheckOutput, events),
    };

    rmSync(target, { recursive: true, force: true });
    mkdirSync(target, { recursive: true });
    cpSync(app, join(target, "app"), {
      recursive: true,
      filter: (source) =>
        !relative(app, source)
          .split("/")
          .some((part) => SKIP.has(part)),
    });
    writeFileSync(join(target, "reply.md"), `${clean(result.result ?? "")}\n`);
    writeFileSync(join(target, "transcript.jsonl"), clean(run.stdout));
    if (!built.builds) {
      writeFileSync(
        join(target, "build.log"),
        clean(`${built.typecheckOutput}${built.bundleOutput}`),
      );
    }
    writeFileSync(
      join(target, "result.json"),
      `${JSON.stringify(record, null, 2)}\n`,
    );
    console.log(
      `${id} run ${number}: builds=${record.builds} tokens=${record.tokens.total} cost=$${record.costUsd?.toFixed(2)} ${record.seconds}s`,
    );
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
};

const { values } = parseArgs({
  options: {
    only: { type: "string" },
    runs: { type: "string", default: "1" },
    force: { type: "boolean", default: false },
  },
});

const prompts = readdirSync(join(HERE, "prompts"))
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.slice(0, -3))
  .sort();
const only = values.only?.split(",");
const unknown = only?.filter((id) => !prompts.includes(id)) ?? [];
if (unknown.length) throw new Error(`no such prompt: ${unknown.join(", ")}`);

for (let number = 1; number <= Number(values.runs); number += 1) {
  for (const id of only ?? prompts) {
    const done = join(OUT, id, `run-${number}`, "result.json");
    if (existsSync(done) && !values.force) continue;
    const prompt = readFileSync(join(HERE, "prompts", `${id}.md`), "utf8");
    await runOne(id, prompt, number);
  }
}
