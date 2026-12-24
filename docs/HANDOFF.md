# Handoff

Updated: S80, commit bde7345

## Now

S80 is done, in an open PR: `ds-field` and `ds-input` around a real label and input (D-200), with a `/field` page in both consumer apps. Nothing is published.

## Next

1. Maintainer: merge the S80 PR. Try autofill in Safari and Firefox and a screen reader on `/field`.
2. Maintainer, before S81: add tag rules `tokens-v*` and `elements-v*` to the `npm-publish` environment (`docs/releasing.md`).
3. S81. Read its section of `docs/PLAN.md`.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `awk`, `node -e` file access and shell redirects.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` cannot see a broken `var()` in CSS; error roles are `--ds-feedback-danger-*`.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- Borders transition: emulate reduced motion before comparing colours in a browser test.
- A theme stylesheet must not apply to a `ThemeScope`: it beats the app's `:root` rules (D-193).
- A browser test of a resting colour must move the pointer away: CI had it over the button.
- A new look needs a line in the start step's `choices` in `content/builder.ts`, or the build fails.
- Through the polyfill, elements are defined after `load`: wait for `:defined` in a test.

## Open

- `next-dev-firefox` "/ hydrates" timed out waiting for the page in some full `check:consumers` runs; 30 repeats alone passed. CI fails on flaky tests.
- Theme files on `main` hold the same content as ui 1.1.0 in another order (since S74c).
- S86 scores the saved runs (one per prompt, D-181) where the git-ignored `evals/baseline-1.0/` exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- 2026-12-24: elements 84 of 84, `check:consumers` 92 of 92, `pnpm check` (site e2e, `check:rsc`, `clean-install.sh` not run).
