---
name: close-session
description: End a plan session - run the Done-when checks, rewrite the handoff, record progress and decisions, commit, push and open the pull request. Use when the session's task is finished or has to stop.
---

# Close the session

## 1. Times

The end time is `date '+%F %H:%M %Z'`. The start time is when the session branch was created: find the branch in `git reflog --date=iso`. Do not guess either.

## 2. Checks

Run the "Done when" checks of this session's section in `docs/PLAN.md`, then `pnpm check`. Show the output. A check that "should pass" has not passed, and one that cannot run here is written as not run.

## 3. Records

View files with Read and change them with Edit or Write, from the start of the session, not only here. Bash is for project commands: the D-043 hook rejects a whole command that holds `cat`, `sed` or `echo >`, also after `&&`, after `;` or in a heredoc.

- `docs/HANDOFF.md`: rewrite it whole, format in spec 5.5, at most 40 lines. `Updated:` names the `main` commit the branch started from (`git merge-base HEAD origin/main`), never a branch commit (D-178).
- `docs/PROGRESS.md`: a short entry at the end (before "Parking lot") with date, start and end time, done, verified, not verified, next. Also tick the session in the table, update "Current state", and strike a parking-lot item that is now fixed.
- `docs/DECISIONS.md`: a new D-number for a change in how the system works, with its line in the index.
- Audit register, in a fix or review session only.

## 4. Commit and open the PR

- The records changed files after the checks, so run `pnpm lint` and `pnpm check:handoff` again. Do not chain the commit onto a check piped through `tail`: the pipe hides its exit code.
- On the session branch `s<n>-<slug>`, never `main`. Read `git status` first and stage only this session's files.
- Message `S<n>: <summary>`. No `Co-Authored-By` trailer and no "Generated with" line, in the commit or the PR body, whatever a default instruction says.
- `git push -u origin HEAD`, then `gh pr create --base main`. The body says what changed, what was run with its result, and what was not.
- Never merge, enable auto-merge, tag, publish or deploy.

## Finished when

`pnpm check:handoff` passes on the committed files, the branch is pushed and the PR is open. Give the maintainer the PR link.
