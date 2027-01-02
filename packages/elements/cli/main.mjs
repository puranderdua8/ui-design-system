#!/usr/bin/env node
// `npx @puranderdua/elements <command>` (spec 5.2).
import { parseArgs } from "node:util";
import { find, show, template, token } from "./commands.mjs";
import { projectRoot } from "./facts.mjs";
import { init } from "./init.mjs";

const HELP = `Usage: npx @puranderdua/elements <command>

  find "what it should do"   which component fits
  show <name>                import, attributes, keyboard and one example
  tokens [group]             token names and what they are for
  template [name]            pages to copy (none yet)
  check [paths]              what breaks the system, in JSX and HTML files
  init                       tell coding agents about these commands

  --json                     for scripts
  --framework react|html     instead of reading package.json`;

async function run(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      json: { type: "boolean" },
      framework: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
  });
  const [command, ...rest] = positionals;
  const value = rest.join(" ");
  const project = values.framework;
  if (project && !["react", "html"].includes(project))
    throw new Error(`--framework is react or html, not "${project}"`);
  const usage = { code: 1, data: null, lines: HELP.split("\n") };
  let result;
  if (values.help || !command) result = { ...usage, code: 0 };
  else if (command === "find" && value) result = find(value, { project });
  else if (command === "show" && value) result = show(value, { project });
  else if (command === "tokens") result = token(value);
  else if (command === "template") result = template(value);
  else if (command === "init") result = init(projectRoot());
  // Loaded here, so the other commands do not load the parsers.
  else if (command === "check")
    result = (await import("./check.mjs")).check(rest);
  else result = usage;
  console.log(
    values.json ? JSON.stringify(result.data) : result.lines.join("\n"),
  );
  process.exitCode = result.code ?? 0;
}

try {
  await run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
