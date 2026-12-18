// Prints the counts of a saved eval folder as a Markdown table.
// Usage: node evals/report.mjs [folder under evals/, default baseline-1.0]
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(
  dirname(fileURLToPath(import.meta.url)),
  process.argv[2] ?? "baseline-1.0",
);
const records = readdirSync(root)
  .sort()
  .flatMap((id) =>
    readdirSync(join(root, id))
      .sort()
      .map((run) =>
        JSON.parse(readFileSync(join(root, id, run, "result.json"), "utf8")),
      ),
  );

const columns = {
  Prompt: (r) => r.prompt,
  Builds: (r) => (r.builds ? "yes" : "no"),
  "Raw elements": (r) => r.rawElements,
  "of which replaceable": (r) => r.replaceableElements,
  "Invented props (final)": (r) => r.inventedProps,
  "Prop errors seen": (r) => r.propErrorsSeen,
  Tokens: (r) => r.tokens.total,
  "Output tokens": (r) => r.tokens.output,
  "Cost (USD)": (r) => r.costUsd.toFixed(2),
  Seconds: (r) => r.seconds,
  Turns: (r) => r.turns,
  Denials: (r) => r.permissionDenials,
};
const row = (cells) => `| ${cells.join(" | ")} |`;
const sum = (pick) => records.reduce((total, r) => total + pick(r), 0);

console.log(row(Object.keys(columns)));
console.log(row(Object.keys(columns).map(() => "---")));
for (const record of records) {
  console.log(row(Object.values(columns).map((pick) => pick(record))));
}

const tags = {};
for (const record of records) {
  for (const [tag, n] of Object.entries(record.rawElementsByTag)) {
    tags[tag] = (tags[tag] ?? 0) + n;
  }
}
console.log(
  `\nRuns: ${records.length}. Build: ${records.filter((r) => r.builds).length}. ` +
    `Raw elements: ${sum((r) => r.rawElements)} (replaceable ${sum((r) => r.replaceableElements)}). ` +
    `Invented props: ${sum((r) => r.inventedProps)} final, ${sum((r) => r.propErrorsSeen)} seen. ` +
    `Tokens: ${sum((r) => r.tokens.total)} (output ${sum((r) => r.tokens.output)}). ` +
    `Cost: $${sum((r) => r.costUsd).toFixed(2)}. Denials: ${sum((r) => r.permissionDenials)}. ` +
    `Claude Code: ${[...new Set(records.map((r) => r.claudeCode))].join(", ")}.`,
);
console.log(
  `Raw elements by tag: ${Object.entries(tags)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, n]) => `${tag} ${n}`)
    .join(", ")}.`,
);
