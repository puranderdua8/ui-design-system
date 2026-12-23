# Handoff

Updated: S74b, commit 2156deb

## Now

`@puranderdua/ui` 1.1.0 is published, M24 is closed, and the site is on 1.1.0 with Aurora (D-194), in an open PR.

## Next

1. The maintainer merges the S74b PR, deploys the site and runs its e2e against it.
2. S75 (trial and gate G1). Read its section of `docs/PLAN.md`.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `awk`, `echo` to a file and shell redirects.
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

- A role that dark changes is listed in every theme's switch; only a default role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check` and `pnpm --filter site test:e2e` (641 passed, 7 skipped), 2026-12-23.
