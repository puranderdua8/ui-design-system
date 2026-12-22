# Handoff

Updated: S67, commit f960a2a

## Now

S67 added `tokens/defaults/` for tokens added after 1.0.0 (D-183, `docs/themes.md`). The set is
empty, so no published CSS value changes. Proof: `docs/evidence/release-3-s67-token-defaults.md`.

## Next

S68: dark role map. Read the "S68" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >` and `node -e` or `-p` with `fs`, also in a chain or heredoc.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).

## Open

- S69: a new role is resolved on `:root`; an older JSON map on a nested scope does not re-resolve it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check` on this branch: exit 0, the WebKit `Select` layout tests included (they timed out on 2026-12-18).
