# Handoff

Updated: S81, commit 6251f6f

## Now

S81 is done, in an open PR: React wrappers generated into `ui` (only `Badge` and `Tooltip` are exported, D-201) and release prep for tokens 0.1.0, elements 0.1.0, ui 1.2.0. Nothing is published. The PR's dependency audit fails: see Open.

## Next

1. Maintainer: decide the `parse5` advisory (Open). CI stays red until then.
2. Maintainer: run the M25 milestone review in a fresh session (`docs/PLAN.md`); not done yet. Fix critical and serious findings as `S81b`.
3. Maintainer: merge, `gh workflow run e2e.yml --ref main`, then add trusted publishers and the `tokens-v*`, `elements-v*` tag rules, and release tokens, elements, ui (runbook, "Releasing").
4. S82, which starts with the M26 kickoff check.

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
- A wrapper must return one element, not a fragment: `cloneElement` and `asChild` reach into it.

## Open

- `pnpm audit --prod` fails: GHSA-wp8c-jm64-5g84, `parse5` under `@lit-labs/ssr` 4.1.0 (latest). It parses only our templates' static strings. Options: ignore it in `auditConfig`, or hold `Tooltip` and the Lit server packages back from 1.2.0.
- Theme files on `main` hold the same content as ui 1.1.0 in another order (since S74c).
- S86 scores the saved runs (one per prompt, D-181) where the git-ignored `evals/baseline-1.0/` exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.

## Proof

- 2026-12-24: `check:consumers` 92 of 92 five times, `check:rsc` and `clean-install.sh` passed (before the rebase on 6251f6f). Site e2e not run.
