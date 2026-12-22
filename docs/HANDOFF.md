# Handoff

Updated: S70, commit 7dd5758

## Now

S70 added the colour roles in light and dark (status, tonal, danger, soft accent, muted surface,
`input.*`, six chart colours), replaced the B06 recipes with the `input.*` roles, and added
`.ds-state-layer` and a colour-vision check of the chart colours (D-187, `docs/themes.md`).

## Next

S71: springs, tempo, character. Read the "S71" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >`, `playwright … >file` and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- A new default var is missing from the pinned site's export: `export.test.ts` allows it (S70).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- In browser tests, open a `Select` with the keyboard. Any WebKit mouse click can miss while the
  display is off (`pmset -g log` shows when). WebKit focuses with Alt+Tab.

## Open

- A role that dark changes is listed in every theme's switch by the build; no other role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`: exit 0 on the branch, `test:layout` 309 passed, 3 skipped.
- `node scripts/test-second-theme.mjs`: OK, "look-alike chart colours fail" included.
