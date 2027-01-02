---
name: add-component
description: Add or change a component - a ds-* element in packages/elements, or a React component or CSS recipe in packages/ui - from failing test to checked result. Use before editing anything under packages/elements/src or packages/ui/src.
---

# Add or change a component

Facts live in the files below; read them, do not repeat them here:

- React: `CONTRIBUTING.md`, "Adding or changing a component", and `packages/ui/CLAUDE.md`.
- Elements: spec `docs/release-3-spec.md` 2.2 to 2.4 (kind, conventions, CSS) and 4.4 (checklist).
- Colours: `tokens/CLAUDE.md`. What is public and what breaks: `docs/versioning.md`.

## Before editing

- View files with Read and change them with Edit or Write. Search with Grep and Glob, or `rg` if the session has neither. Bash is for `pnpm`, `git`, `gh`, `node` and that `rg`: the D-043 hook rejects a whole command that holds `cat`, `sed` or `echo >`, also after `&&`, after `;` or in a heredoc.
- Read the nearest existing component and its tests (`button.ts` for an enhancer, `tooltip.ts` for a shadow element).
- A new element: choose its kind (spec 2.2) and write it down before code.

## Work in this order

1. **Test first.** For a bug, watch the test fail before the fix.
   - Element: `packages/elements/test` (markup in `server.mjs`, tests in `*.spec.ts`, manifest facts in `manifest.test.mjs`). `pnpm --filter @puranderdua/elements test:browsers` after `pnpm --filter @puranderdua/elements build`.
   - React: `packages/ui/e2e` for layout, colour and tone. `pnpm --filter @puranderdua/ui exec playwright test -g '<name>'`
2. **Write it.** An element: the files of spec 2.3, its JSDoc with the `@ds…` guidance tags, a line in `src/index.ts`, and a `:not(:defined)` rule if it is a shadow element. A new `ui` component: its three guidance lines, search words (`also`) and one `example` in `packages/elements/guidance/react.json`; for an element, `@dsAlso`, `@dsExample` and, if it takes keys, `@dsKeyboard`.
3. **If colours or tones changed:** every role on every surface it can sit on goes in `tokens/contrast-pairs.json`. `check-tone-recipes` only sees plain `.ds-tone-<name>` selectors. Run `pnpm tokens:check`.
4. **Records:** the root `CHANGELOG.md` under `## Unreleased`; for React also story, provenance and exports.
5. **Look at it:** screenshots at 375 px and 1280 px, light and dark. Open them, then give them to the maintainer.

## Finished when

Each line is true, or you say why it does not apply. For elements, spec 4.4 is the full list; a line that needs a later session (consumer apps S78, wrappers and stories S81) is named as not done.

- [ ] Only `--ds-*` roles: no raw colour, size or `z-index`.
- [ ] Every user-visible string can be set, with an English default.
- [ ] Unit, keyboard and axe tests pass.
- [ ] Right-to-left, forced colours, print, reduced motion and inside a flex row, in Chromium, Firefox and WebKit.
- [ ] Every theme, light and dark, on every tone it is allowed on.
- [ ] Targets are at least 24 px.
- [ ] Element: readable with JavaScript off; kind and three guidance lines in the manifest.
- [ ] React: a story with usage and accessibility notes covers a new part or prop; a new component has its three lines in the manifest.
- [ ] CHANGELOG line, and screenshots seen.
- [ ] `pnpm check` passes. It must: do not finish on a partial run.
