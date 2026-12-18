import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { checkHandoff, commitInHistory } from "./check-handoff.mjs";

const head = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
  encoding: "utf8",
}).trim();

const handoff = (sha = head) =>
  [
    "# Handoff",
    "",
    `Updated: S64, commit ${sha}`,
    "",
    "## Now",
    "",
    "## Next",
    "",
    "## Do not repeat",
    "",
    "## Open",
    "",
    "## Proof",
    "",
  ].join("\n");

test("a complete handoff that names a real commit passes", () => {
  assert.deepEqual(checkHandoff(handoff()), []);
});

test("a fake commit fails", () => {
  const problems = checkHandoff(
    handoff("0123456789abcdef0123456789abcdef01234567"),
  );
  assert.equal(problems.length, 1);
  assert.match(problems[0], /not in this branch's history/);
});

test("only a commit counts, not a branch name or an option", () => {
  assert.equal(commitInHistory(head), true);
  assert.match(checkHandoff(handoff("main"))[0], /missing line "Updated/);
  assert.match(checkHandoff(handoff("--all"))[0], /missing line "Updated/);
});

test("each missing heading fails", () => {
  for (const heading of ["Now", "Next", "Do not repeat", "Open", "Proof"]) {
    const problems = checkHandoff(handoff().replace(`## ${heading}\n`, ""));
    assert.deepEqual(problems, [`missing heading "## ${heading}"`]);
  }
});

test("40 lines pass and 41 fail", () => {
  const padded = (total) => {
    const base = handoff().replace(/\n+$/, "");
    return `${base}${"\n- x".repeat(total - base.split("\n").length)}\n`;
  };
  assert.deepEqual(checkHandoff(padded(40)), []);
  assert.deepEqual(checkHandoff(padded(41)), ["41 lines; the limit is 40"]);
});
