// docs/HANDOFF.md (spec 5.5, D-178): at most 40 lines, all five headings, and the
// commit it names is in this branch's history.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL, URL } from "node:url";

const MAX_LINES = 40;
const HEADINGS = ["Now", "Next", "Do not repeat", "Open", "Proof"];
const UPDATED = /^Updated: S\d+[a-z]?, commit ([0-9a-f]{7,40})$/;

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

/** True when `sha` is a commit that HEAD descends from, so a clone of this branch has it. */
export const commitInHistory = (sha) => {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", sha, "HEAD"], {
      cwd: repoRoot,
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
};

export const checkHandoff = (text, hasCommit = commitInHistory) => {
  const lines = text.replace(/\n+$/, "").split("\n");
  const problems = [];
  if (lines.length > MAX_LINES) {
    problems.push(`${lines.length} lines; the limit is ${MAX_LINES}`);
  }
  for (const heading of HEADINGS) {
    if (!lines.includes(`## ${heading}`))
      problems.push(`missing heading "## ${heading}"`);
  }
  const updated = lines.map((line) => UPDATED.exec(line)).find(Boolean);
  if (!updated) {
    problems.push('missing line "Updated: S<n>, commit <sha>"');
  } else if (!hasCommit(updated[1])) {
    problems.push(
      `commit ${updated[1]} is not in this branch's history (name a commit on main; a shallow clone needs "git fetch --unshallow")`,
    );
  }
  return problems;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const file = process.argv[2] ?? `${repoRoot}docs/HANDOFF.md`;
  const problems = checkHandoff(readFileSync(file, "utf8"));
  if (problems.length > 0) {
    console.error(`check-handoff: ${file}\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
  console.log("check-handoff: ok");
}
