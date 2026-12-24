# Handoff

Updated: S81, commit 8b70583

## Now

S81 is done, in an open PR: React wrappers generated into `ui` (only `Badge` is shipped, D-201, D-202) and release prep for tokens 0.1.0, elements 0.1.0, ui 1.2.0. Nothing is published.

## Next

1. Maintainer: run the M25 milestone review in a fresh session (`docs/PLAN.md`); not done yet. Fix critical and serious findings as `S81b`.
2. Maintainer: merge, `gh workflow run e2e.yml --ref main`, then add trusted publishers and the `tokens-v*`, `elements-v*` tag rules, and release tokens, elements, ui (runbook, "Releasing").
3. S82, which starts with the M26 kickoff check.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `awk`, `node -e` file access and shell redirects.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` cannot see a broken `var()` in CSS; error roles are `--ds-feedback-danger-*`.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- Borders transition: emulate reduced motion before comparing colours in a browser test.
- A theme stylesheet must not apply to a `ThemeScope`: it beats the app's `:root` rules (D-193).
- A browser test of a resting colour must move the pointer away: CI had it over the button.
- A new look needs a line in the start step's `choices` in `content/builder.ts`, or the build fails.
- Through the polyfill, elements are defined after `load`: wait for `:defined` in a test.
- A wrapper must return one element, not a fragment: `cloneElement` and `asChild` reach into it.

## Open

- `ui` does not ship `Tooltip` until `@lit-labs/ssr` takes `parse5` 8.1.1 or later (D-202).
- Theme files on `main` hold the same content as ui 1.1.0 in another order (since S74c).
- S86 scores the saved runs (one per prompt, D-181) where the git-ignored `evals/baseline-1.0/` exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.

## Proof

- 2026-12-24: audit, `pnpm check`, `check:consumers` 92 of 92, `check:rsc` and `clean-install.sh` passed. Site e2e not run.
