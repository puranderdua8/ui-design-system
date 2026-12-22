# Handoff

Updated: S74, commit 17e6d69

## Now

`@puranderdua/ui` 1.1.0 is prepared on PR #126 and every Definition of Done check passes (D-191 to D-193).

## Next

1. The maintainer merges #126, tags `v1.1.0` on the merge commit, pushes it and approves `npm-publish`.
2. The maintainer runs the site e2e workflow to close M24 (D-182).
3. A site session pins 1.1.0: update the Builder (44 unit tests, `scopedRoles`/`on`/`or`) and offer Aurora.
4. Then S75 (trial and gate G1). Read its section of `docs/PLAN.md`.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `echo >`, `>` redirects and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- Borders transition: emulate reduced motion before comparing colours in a browser test.
- A theme stylesheet must not apply to a `ThemeScope`: it beats the app's `:root` rules (D-193).

## Open

- A role that dark changes is listed in every theme's switch; only a default role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `docs/evidence/release-3-s74-release-prep.md`: check, rsc, clean install, e2e, audit, diff with 1.0.1.
