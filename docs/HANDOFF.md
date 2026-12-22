# Handoff

Updated: S68, commit 145af90

## Now

S68 added dark mode to the tokens: `tokens/modes/dark.json`, a `[data-ds-mode="dark"]` block per
theme and `dark.vars` in the JSON (D-184, `docs/themes.md`). Contrast passes in 4 themes × 2 modes.
Proof and screenshots: `docs/evidence/release-3-s68-dark/`.

## Next

S69: theme, mode and direction as attributes. Read the "S69" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >` and `node -e` or `-p` with `fs`, also in a chain or heredoc.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.

## Open

- S69: an inline light `vars` map on `ThemeScope` beats the dark block inside it.
- S69: a new role is resolved on `:root`; an older JSON map on a nested scope does not re-resolve it.
- S70: review D-185 (field outline in place of fill) when adding `input.fg`.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check` on this branch: exit 0 on the last run. Earlier runs the same day failed four WebKit
  `Select` layout tests, on this branch and on a clean copy of `main`.
