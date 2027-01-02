# Handoff

Updated: S84, commit 6daeb6a

## Now

S84 is done, in an open PR (`s84-checker`): `npx @puranderdua/elements check` has the six rules for JSX and HTML (`packages/elements/cli/`, D-205).

## Next

S85: builder skills. Read: spec 5.4, `packages/elements/cli/commands.mjs` and `init.mjs`, `packages/elements/README.md`.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it (D-178).
- The D-043 hook rejects `cat`, `sed`, `tail`, `awk`, `node -e` file access and shell redirects.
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
- `pnpm check` leaves `apps/docs/.storybook/storybook.lock`: do not commit it.

## Open

- Maintainer: merge the S84 PR.
- `show` does not look at the installed `ui` version, so an app before 1.2.0 is still shown `Badge`.
- `ui` does not ship `Tooltip` until `@lit-labs/ssr` takes `parse5` 8.1.1 or later (D-202).
- S86 scores the saved runs (one per prompt, D-181) where the git-ignored `evals/baseline-1.0/` exists.
- S63 looked undeployed on 2026-12-18. Deploy, then run the site e2e against it.

## Proof

- 2027-01-02: `pnpm check` passed; `check:consumers` 95 of 95, with five command answers per app.
- `check apps/site`: no findings in 64 files, 0.16 s.
