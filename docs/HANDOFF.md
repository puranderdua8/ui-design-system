# Handoff

Updated: S69b, commit 06c18d5

## Now

S69 (PR 118, merged) made `data-ds-theme`, `data-ds-mode` (`light`, `dark`, `system`) and `dir` work
on any element, nested in any order (D-186, `docs/themes.md`). S69b fixed the four WebKit `Select`
tests: with the Mac's display off, headless WebKit puts a mouse click outside the window, so they
open the list by keyboard.

## Next

S70: colour roles and state layers. Read the "S70" section of docs/PLAN.md.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >`, `playwright … >file` and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- In browser tests, open a `Select` with the keyboard. Any WebKit mouse click can miss while the
  display is off (`pmset -g log` shows when).

## Open

- S70: review D-185 (field outline in place of fill) when adding `input.fg`.
- A role that dark changes is listed in every theme's switch by the build; no other role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`: exit 0 after merging `main` (06c18d5) into this branch.
- With the display off, before the merge: `test:layout` passed; three of the old tests timed out.
