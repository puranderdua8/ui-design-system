# Handoff

Updated: S69b, commit d37f5fc

## Now

S69 (theme, mode and direction as attributes) is in PR 118. S69b fixed the four WebKit `Select`
tests: they open the list by keyboard, because with the Mac's display off headless WebKit puts a
mouse click outside the window.

## Next

Merge PR 118, then S70: colour roles and state layers. Read the "S70" section of docs/PLAN.md.

## Do not repeat

- In browser tests, do not click a `Select`: open it with the keyboard. Any WebKit mouse click can
  miss while the display is off (`pmset -g log` shows when).

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `echo >` and `node -e` or `-p` with `fs`, also in a chain or heredoc.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.

## Open

- S70: review D-185 (field outline in place of fill) when adding `input.fg`.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`: exit 0. `test:layout`: 273 passed, three runs in a row with the display on and once
  with it off; three of the old tests timed out in that same display-off window.
