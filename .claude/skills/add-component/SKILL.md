---
name: add-component
description: Add or change a React component or its CSS recipe in packages/ui, from failing test to checked result. Use before editing anything under packages/ui/src. Covers today's React components, not custom elements.
---

# Add or change a component

Facts live in the files below; read them, do not repeat them here:

- Steps: `CONTRIBUTING.md`, "Adding or changing a component".
- Rules: `packages/ui/CLAUDE.md`; for colours also `tokens/CLAUDE.md`.
- What is public and what breaks: `docs/versioning.md`.

Custom elements are out of scope until S77 extends this skill.

## Before editing

- View files with Read and change them with Edit or Write. Search with Grep and Glob, or `rg` if the session has neither. Bash is for `pnpm`, `git`, `gh`, `node` and that `rg`: the D-043 hook rejects a whole command that holds `cat`, `sed` or `echo >`, also after `&&`, after `;` or in a heredoc.
- Read the nearest existing component and its tests.

## Work in this order

1. **Test first.** For a bug, write the test and watch it fail before the fix. Layout, colour and tone behaviour goes in `packages/ui/e2e` (a case in `fixture/main.tsx`, a test in `layout.spec.ts`):
   `pnpm --filter @puranderdua/ui exec playwright test -g '<name>'`
2. **Change the component**, then run that test again.
3. **If colours or tones changed:** every role on every surface it can sit on goes in `tokens/contrast-pairs.json`. `check-tone-recipes` only sees plain `.ds-tone-<name>` selectors, so a nested or compound selector needs its own fixed pairs. Run `pnpm tokens:check`.
4. **Records:** story, provenance and exports as CONTRIBUTING says. The CHANGELOG is the root `CHANGELOG.md`, under `## Unreleased`.
5. **Look at it** (working rule 8 in `docs/PLAN.md`): screenshots at 375 px and 1280 px, light, and dark once it exists (S68). Open them, then give them to the maintainer.

## Finished when

Each line is true, or you say why it does not apply:

- [ ] Only `--ds-*` roles: no raw colour, size or `z-index`.
- [ ] Every user-visible string is a prop with an English default.
- [ ] Unit, keyboard and axe tests pass.
- [ ] Layout and environments (right-to-left, forced colours, print, reduced motion, inside a flex row) pass in Chromium, Firefox and WebKit.
- [ ] Every theme, on every tone it is allowed on.
- [ ] Targets are at least 24 px.
- [ ] A story with usage and accessibility notes covers a new part or prop.
- [ ] CHANGELOG line, and screenshots seen.
- [ ] `pnpm check` passes. It must: do not finish on a partial run.
