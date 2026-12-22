# Handoff

Updated: S73, commit e2a4792

## Now

S73 added the flagship theme, `aurora`, in light and dark (D-190, `docs/themes.md`). The other four
themes are unchanged. The site does not offer it: it is pinned to a published `ui` without it.

## Next

S74: ui 1.1.0 release prep. Read the "S74" section of docs/PLAN.md and the Definition of Done.
First confirm the maintainer approved the Aurora screenshots in `docs/evidence/release-3-s73-aurora/`.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `echo >`, `>` redirects and `node -e` with `fs`.
- `evals/run.mjs` uses the `claude` CLI's own login (`claude auth login`), not the desktop app's.
- A new token goes in `tokens/defaults/`, not `semantic/` or the theme folders (D-183).
- A theme may override a new default; the site's folder-equality test skips those names.
- `contrast.mjs` reads resolved JSON values, so it cannot see a broken `var()` in the CSS.
- After a planted fault in `build-tokens.mjs`, run `pnpm tokens:build`: the CSS stays broken.
- WebKit mouse tests fail with the display off: run `caffeinate -d -u -i pnpm check`.
- Borders transition: emulate reduced motion before comparing colours in a browser test.
- Firefox applies an emulated `contrast` only after a page load.

## Open

- A role that dark changes is listed in every theme's switch by the build; no other role may alias it.
- S86 scores the saved runs. One run per prompt, under the conditions in D-181.
- `evals/baseline-1.0/` is git-ignored: S86 must run where the folder still exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open.

## Proof

- `pnpm check`: exit 0 on the branch, display held awake.
- Contrast: 357 pairs pass for each of 5 themes × 2 modes.
