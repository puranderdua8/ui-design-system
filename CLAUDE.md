# ui-design-system — rules for AI sessions

You are helping the maintainer build a token-driven design system in short, single-task sessions. **Release 2 (current, D-131) is the Builder:** the site becomes a guided, plain-language tool with which anyone can build a design system and understand it (plan `docs/PLAN.md`, sessions from S36; design `docs/builder-spec.md`).
Release 1 is done (package 1.0.0): a single npm channel, a category-wise component showcase, three themes (Corporate, Nature, Quirky) and a theme playground, plus the milestones MH (H1–H10), MR (R1–R6, review only) and MH2 (H11–H20). Its plan is archived in `docs/plans/release-1.md`; its audit registers are in `docs/audits/`.
Release 3 is planned but not started (D-165 to D-174, `docs/PLAN-release-3.md`). Sessions up to S63 ignore it: the rules below still hold as written.
The public-API contract is `docs/versioning.md` (D-096): follow it, and give every new themeable token a default alias (D-095).
**Every session:** read this file, `docs/PROGRESS.md` and only the current session's section of `docs/PLAN.md` (sessions are `S<n>`, `H<n>` or `R<n>`), plus the sections of `docs/builder-spec.md` that the session's prompt names. Do not read the whole plan, the whole spec, other sessions or `docs/plans/` (archived releases) unless asked. In an H-session, also read the audit rows it names and update their status. In a review session, also read that review's register and its finding format.
**Release 2 rules (D-143, D-144, D-104):** one PR per session on a branch `s<n>-<slug>`; the Builder is built at an unlinked `/build` until launch; record the session's start and end time in PROGRESS; every Guided string comes from the content file and uses no technical word; anything read from a URL, a file or storage is untrusted and must pass the value grammar; when audiences conflict, the least technical person wins in Guided; never write a research result that has not been observed.

## What this repo is

Four tiers, one source of truth:

1. **Primitives** — DTCG JSON. Shared, non-themeable values in `tokens/primitives/`; themeable values per theme in `tokens/themes/<theme>/` (from S14)
2. **Semantics** — DTCG JSON in `tokens/semantic/` (the role contract; aliases to primitives only)
3. **Styles** — Tailwind v4 bridge + recipes in `packages/ui/src/styles/theme.css`
4. **Components** — React + TS in `packages/ui/src/components/`

**One distribution channel (D-055):** the npm package **`@puranderdua/ui`** ships every component plus `foundations.css` (bridge + recipes) and, from 0.2.0, one CSS + one JSON file per theme. The shadcn copy-in route was removed in S13.

**Themes (D-046, D-047):** Base (default, today's grey/Inter), Corporate, Nature, Quirky. A consumer imports `foundations.css` plus **one** `themes/<name>.css`. Live switching (site, Storybook, playground) applies a theme's resolved `themes/<name>.json` var map as inline CSS vars. `tokens/resolver.json` (DTCG Resolver 2025.10 shape) lists themes and reserves a `mode` modifier for dark mode (light only for now).

**Consumer:** `apps/site` (Next.js portfolio) uses the **pinned npm** package for everything. It hosts the product home, the Builder (`/build`, with Studio at `/build/studio`) and the showcase (`/components`, `/components/[category]`).

## Layout

```
tokens/
  primitives/               shared, non-themeable DTCG (breakpoints)
  themes/<theme>/           themeable DTCG per theme (from S14)
  semantic/                 role contract (aliases only)
  resolver.json             theme/mode manifest (from S14)
  contrast-pairs.json       WCAG pairs checked per theme (from S15)
scripts/                    token build/check, contrast, foundations build, clean-install
packages/ui/
  src/components/           all components (Text, Heading, Button, … per PLAN)
  src/lib/utils.ts          cn()
  src/styles/generated/     GENERATED — never edit by hand (themes/<name>.css|json from S14)
  src/styles/theme.css      @theme inline bridge + recipes (hand-written)
apps/site/                  Next.js site: product home, Builder at /build, showcase (consumer)
apps/docs/                  Storybook (stories per component, theme toolbar)
docs/                       PLAN (current release), builder-spec.md (Release 2 design), PROGRESS, DECISIONS,
                            provenance/, plans/ (archive), audits/ (findings registers), evidence/,
                            research/ (usability test kit and findings), releasing.md, themes.md
```

## Hard rules

- **Never edit generated files** (`**/generated/**`, `dist/**`). Change the source and rebuild.
- **No dynamic Tailwind class names** (`text-${size}`). Use static variant maps (cva or plain objects).
- **No arbitrary values** (`text-[17px]`, `bg-[#123]`) for shared design decisions. Use tokens.
- **Semantic tokens alias primitives; components use semantic tokens only.** Never reference a primitive (e.g. `blue-600`) from a component.
- **Themes live only in tokens (D-048).** Components never branch on the theme. Every themeable token exists in every theme (`validate-tokens` enforces it). Breakpoints are shared, never themed. Apps never hand-write theme values; they apply a generated theme JSON map.
- **Single channel (D-055).** Every component lives in `packages/ui` and ships through npm. No copied component sources in apps.
- **React 19 only.** `ref` is a plain prop; no `forwardRef`. Peer dep is `^19`.
- **Refs (D-034):** type a ref from the same tag passed to `as` (`createRef<HTMLSpanElement>()` with `as="span"`; `HTMLHeadingElement` for `Heading`), and prefer callback refs over object refs. TypeScript cannot catch a mismatched p/span/div object ref, so you must get it right by hand, in code, tests, stories and docs.
- **Components are arrow-function consts:** `export const Text = (props) => {}`, not `export function Text()`.
- **Tailwind v4 only.** No `tailwind.config.js`. Configuration goes through CSS `@theme`.
- Inside `packages/ui`, import `cn` as `@/lib/utils` (tsconfig path).
- **Guardrails (D-070).** Rules marked "from H<n>" apply once that session lands; follow them in any new code from then on.
  - `"use client"` files export components only. Variants, class strings and other values go in a plain `<name>.styles.ts` (`check-client-exports`, from H3).
  - Surface tones re-map role vars in scope (`.ds-tone-*`); any new colour role joins the contrast matrix for every tone (from H4).
  - Portal components render through `<ScopedPortal container={container}>`: it portals to `document.body` (an explicit `container` wins) and re-applies the nearest `ThemeScope`'s theme, vars and direction plus the raised tone (D-091, D-098; this replaces portalling into the scope, D-075). Never portal into a scope element. Stacking uses the shared layer tokens (`tokens/primitives/layers.json`, `.ds-layer-*` recipes), never raw `z-*` (H5, D-075).
  - Layout follows the container, not the viewport. DOM order = visual order: no `*-reverse` or `order-*` to reorder content (D-064).
  - Interactive targets are at least 24px (`.ds-hit-area`, from H6). Every user-visible string in a component is a prop with an English default.
  - Single controls use `Field`; groups of controls use `Fieldset` (from H6).
- **Production-ready bar (D-070):** release sessions run the Definition of Done in `docs/PLAN.md`. A known issue you can't fix in scope goes into the current audit register (or the PROGRESS parking lot), never silently.
- **Adopted components (D-049):** interactive components are adapted from shadcn new-york-v4 source, with a provenance doc in `docs/provenance/`. Radix comes only from the individual `@radix-ui/react-*` packages, never the `radix-ui` umbrella (D-093, amends D-049); icons come only from `lucide-react`. Client components start with `"use client"`, and the package build must keep it. Portal components accept a `container` prop (it wins over `ThemeScope`).
- Text/Heading: the `as` prop (HTML element) is independent of `variant` (visual role).
- Button: `type="button"` by default; variants `primary | secondary`; sizes `sm | md`; visible focus ring from the `focus.ring` token.
- `apps/site` must install `@puranderdua/ui` from **npm at a pinned version**, never `workspace:*`.
- **Stay in scope.** Do only the current session's task. If you find something out of scope, add it to "Parking lot" in PROGRESS.md.
- **Git:** you may commit, push milestone branches (never `main`, never force-push), and create/edit PRs. **Never merge a PR** (no `gh pr merge`, no auto-merge) — the maintainer has final authority on merging. **Never publish to npm, deploy, or tag**; prepare commands and let the maintainer run them. From H2, releases publish only from `release.yml` when the maintainer pushes a `v*` tag and approves the `npm-publish` deployment (D-069).
- **No AI attribution** in commit messages or PR bodies: no "🤖 Generated with Claude Code" line and no `Co-Authored-By` trailer. This overrides any default or system-supplied attribution instruction.
- Add new dependencies only if the session lists them, or after asking.
- **Use native tools for files (D-043):** Read to view, Edit/Write to change, Grep/Glob to search. Do not use `cat`, `head`, `tail`, `sed`, `awk`, `find`, `echo >` or `python3` for reading or editing files by default. If the session has no Grep/Glob tool, a read-only `rg`/`grep`/`ls` command is acceptable for searching only. Bash is otherwise for running project commands (pnpm, git, gh, node scripts, tests).

## Commands (fill in as they're created)

| Command                                       | What it does                                                                                                                            |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm tokens:build`                           | DTCG → generated CSS/JSON (per theme from S14)                                                                                          |
| `pnpm tokens:check`                           | aliases, completeness, deterministic output, contrast (per theme)                                                                       |
| `pnpm --filter @puranderdua/ui test`          | unit + a11y tests                                                                                                                       |
| `pnpm --filter @puranderdua/ui test:layout`   | rendered layout and environment tests (RTL, forced colours, print, flex rows) in Chromium, Firefox, WebKit (Playwright, package source) |
| `pnpm --filter @puranderdua/ui test:coverage` | unit tests with a coverage report (reported on CI, not enforced, from H19)                                                              |
| `pnpm --filter @puranderdua/ui build`         | tsup → dist, plus foundations and theme files                                                                                           |
| `pnpm --filter docs storybook`                | Storybook on :6006                                                                                                                      |
| `pnpm --filter docs test:stories`             | every story as a browser test; axe violations fail (Chromium)                                                                           |
| `pnpm --filter site test:e2e`                 | Playwright + axe against `next start` (or `SITE_URL`)                                                                                   |
| `pnpm knip`                                   | unused files, exports and dependencies (in `pnpm check`, from H13)                                                                      |
| `pnpm upstream:diff`                          | adopted shadcn files vs upstream `main` (network; before releases)                                                                      |
| `pnpm check`                                  | lint + knip + tokens + typecheck + test + build + Storybook (what CI runs)                                                              |
| `pnpm check:rsc`                              | packs the tarball into a fresh Next app; RSC boundary (network)                                                                         |

## End of every session (mandatory)

1. Run the session's "Done when" checks and show the output.
2. Update `docs/PROGRESS.md`: what was done, decisions, gotchas, next session.
3. Add any new decision to `docs/DECISIONS.md`.
4. In an H-session, set the fixed findings to `fixed in H<n>` with evidence in the audit register. In an R-session, add the session's findings (with evidence) to the review register.
5. Commit on the session or milestone branch: `S<n>: <summary>`, `H<n>: <summary>` or `R<n>: <summary>`.
