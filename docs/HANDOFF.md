# Handoff

Updated: S72, commit b8b2db6

## Now

S72 added control sizes `xs`, `lg`, `xl`, a fluid `hero` type role (`.ds-type-hero`), radius roles
`detail`, `overlay`, `feature` with `.ds-nest`, `data-ds-density` (also a `ThemeScope` prop) and
`prefers-contrast: more` (D-189, `docs/themes.md`). Defaults look as on `main`.

## Next

S73: flagship theme. Read the "S73" section of docs/PLAN.md. The maintainer first names the theme,
one thing it must feel like and one it must never look like.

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
- Geometry and computed styles of eight fixture cases: identical to `main` in three browsers.
