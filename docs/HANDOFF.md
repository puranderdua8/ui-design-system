# Handoff

Updated: S76, commit c1eaee7

## Now

S76 is done, in an open PR: `tokens`, `elements` (empty) and `ui`, at tokens 0.1.0 and elements 0.1.0, none published (D-196). `release.yml` has not run with the new tags.

## Next

1. Maintainer: merge the S76 PR.
2. Maintainer, before S81: add tag rules `tokens-v*` and `elements-v*` to the `npm-publish` environment (`docs/releasing.md`).
3. S77. Read its section of `docs/PLAN.md`.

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

- The trial report asks for a change to spec 2.9: an enhancer wrapper has to render ids and ARIA.
- A role that dark changes is listed in every theme's switch; only a default role may alias it.
- Theme files on `main` hold the same content as ui 1.1.0 in another order (since S74c).
- S86 scores the saved runs (one per prompt, D-181) where the git-ignored `evals/baseline-1.0/` exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`, `check:rsc` and `clean-install.sh`, 2026-12-23 (site e2e not run).
