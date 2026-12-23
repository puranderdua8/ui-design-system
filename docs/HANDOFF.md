# Handoff

Updated: S75, commit 4e83570

## Now

The S75 trial is run and written up in `docs/evidence/2026-12-23-elements-trial.md`, in an open PR. Recommendation: go. **S75 is not done:** the screen reader has not run and G1 is not decided.

## Next

1. Maintainer: in `../s75-trial/` run `node servers.mjs`, then the screen-reader check on `http://localhost:4761` and `:4760` (report, question 2). Record what was heard.
2. Maintainer: decide G1 and record it as a D-entry; tick S75 in `PROGRESS.md`.
3. Then, if go: S76. Its first step is the maintainer's npm setup.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `awk`, `node -e` file access and shell redirects.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- Borders transition: emulate reduced motion before comparing colours in a browser test.
- A theme stylesheet must not apply to a `ThemeScope`: it beats the app's `:root` rules (D-193).
- A browser test of a resting colour must move the pointer away: CI had it over the button.
- A new look needs a line in the start step's `choices` in `content/builder.ts`, or the build fails.

## Open

- The report asks for a change to spec 2.9: an enhancer wrapper has to render ids and ARIA.
- A role that dark changes is listed in every theme's switch; only a default role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`, 2026-12-23, after the report (site e2e not run: no site change).
