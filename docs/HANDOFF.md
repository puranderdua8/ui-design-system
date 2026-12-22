# Handoff

Updated: S74, commit 17e6d69

## Now

S74 prepared `@puranderdua/ui` 1.1.0 on a draft PR. **It is not ready to tag.**

## Next

1. The maintainer merges #125 (S73b, M24 fixes; it contains #124).
2. Merge `main` into `s74-ui-1.1.0-prep`. Expect conflicts in `themes.md`, DECISIONS, PROGRESS, this file.
3. Add the CHANGELOG line for S73b's field fix, then run every Definition of Done check again.
4. Decide the `ThemeScope theme="base"` override finding (evidence, "something did move", 1).

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `echo >`, `>` redirects and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- A public `ds-*` class is never removed in a minor, even one only components used (D-192).

## Open

- Pinning the site to 1.1.0 needs Builder work: 43 false contrast failures, 55 unit tests.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `docs/evidence/release-3-s74-release-prep.md`: check, rsc, clean install, e2e, audit, diff with 1.0.1.
