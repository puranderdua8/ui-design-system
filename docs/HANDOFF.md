# Handoff

Updated: S71, commit 4c29354

## Now

S71 added springs as tokens (`spring.*`, built into `--ds-motion-spring-*` and `-duration`),
`--ds-motion-tempo` in the transition recipes, `--ds-motion-travel` (0 under reduced motion) and
a character for Corporate, Nature and Quirky (D-188, `docs/themes.md`). No component uses a
spring yet.

## Next

S72: sizes, corners, density, contrast. Read the "S72" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `echo >` and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- A theme that overrides a default fails the site's folder-equality test unless that test skips
  names newer than the pinned package (`engine.test.ts`, S71).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- In browser tests, open a `Select` with the keyboard: a WebKit mouse click can miss while the
  display is off. WebKit focuses with Alt+Tab. The layout gallery is `/?case=environments`.

## Open

- A role that dark changes is listed in every theme's switch by the build; no other role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`: exit 0 on the branch, `test:layout` 321 passed, 3 skipped.
- `node scripts/test-second-theme.mjs`: OK.
