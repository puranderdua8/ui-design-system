# Handoff

Updated: S66, commit acf00e7

## Now

S66 saved the eval baseline for `ui` 1.0.1: 12 runs, all build. Counts and conditions are in
`docs/evidence/release-3-s66-baseline.md`; outputs in `evals/baseline-1.0/` (local only). M23 is done.

## Next

S67: defaults for new tokens. Read the "S67" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >` and `node -e` or `-p` with `fs`, also in a chain or heredoc.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.

## Open

- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check` on this branch: **exit 1**. Four WebKit `Select` tests in `test:layout` time out, twice in
  a row; `packages/` is identical to `main`. The other steps pass. CI on PR #114 passed, e2e included.
