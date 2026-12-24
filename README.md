# ui-design-system

A small, token-driven design system: **Text**, **Heading**, **Button**, **Link** and layout components (**Container**, **Grid**, **Stack**, **Cluster**, **Section**, **Split**, **Sidebar**) and form components (**Label**, **Field**, **Fieldset**, **Input**, **Checkbox**, **RadioGroup**, **RadioCard**, **Select**, **Slider**, **ToggleGroup**) and the **AlertDialog** overlay and display components (**Card**, **Tabs**, **Banner**, **Badge**, **Tooltip**) for React 19 and Tailwind CSS v4, distributed as one npm package, with five themes (**Base**, **Corporate**, **Nature**, **Quirky**, **Aurora**). Release 1 is complete (see [Roadmap](#roadmap) and the [v1 release notes](docs/releases/v1.md)).

- Site: https://ui-design-system-beta.vercel.app/
- Component showcase: https://ui-design-system-beta.vercel.app/components (Typography, Layout, Forms, Actions, Display; the header switches the theme)
- Builder: https://ui-design-system-beta.vercel.app/build (guided steps, live preview, readability checks, share link, style guide and files; Studio view at `/build/studio`)
- Storybook: https://ui-design-system-storybook-mu.vercel.app/
- npm package: [`@puranderdua/ui`](https://www.npmjs.com/package/@puranderdua/ui)

## How it is built: four tiers

```text
1. Primitives   tokens/primitives/   DTCG JSON: raw scales (colour, type, size)
        ↓ alias
2. Semantics    tokens/semantic/     DTCG JSON: roles (text, primary, focus ring), alias primitives only
        ↓ build (Style Dictionary)
3. Styles       packages/ui/src/styles/   Tailwind v4 `@theme inline` bridge + type/focus recipes
        ↓ use
4. Components   packages/ui/src/components/   Text, Heading, Button, Link, layout, forms (semantic tokens only)
```

Generated files (`**/generated/**`, `dist/**`) are never edited by hand. Change the source and rebuild.

## Install via npm

```bash
npm install @puranderdua/ui react react-dom tailwindcss
```

In your global CSS (adjust the `@source` path to where the file lives):

```css
@import "tailwindcss";
@import "@puranderdua/ui/foundations.css";
@source "../node_modules/@puranderdua/ui/dist";
```

Other layouts (monorepo, hoisted dependencies) and how to verify the path against your built CSS are in the package README.

```tsx
import { Button, Heading, Text } from "@puranderdua/ui";
```

Full usage notes: [`packages/ui/README.md`](packages/ui/README.md).

From 0.2.0, `foundations.css` carries no token values: you also import one theme, e.g. `@import "@puranderdua/ui/themes/base.css";` (D-056).

## Themes

Five themes ship, each a CSS file and a JSON map: `themes/base`, `themes/corporate`, `themes/nature`, `themes/quirky`, `themes/aurora`. Import `foundations.css` plus **one** of them. From 1.1.0 each has a light and a dark mode, switched with `data-ds-mode`, and any region takes a density with `data-ds-density`. Details, fonts and how to write your own are in [`docs/themes.md`](docs/themes.md).

To make a custom theme, open [Studio](https://ui-design-system-beta.vercel.app/build/studio), start from a theme, adjust it and use **Export**. Put the four JSON files in `tokens/themes/<name>/`, list them under a `<name>` theme in `tokens/resolver.json`, then run `pnpm tokens:build` and `pnpm tokens:check` (completeness and contrast). `apps/site/src/playground/export.test.ts` runs exactly this round trip.

## Tailwind setup

Tailwind v4 only, configured through CSS (`@theme`); there is no `tailwind.config.js`. Components use static class names and semantic tokens, so Tailwind must scan the package (`@source`). See [`docs/styling-rules.md`](docs/styling-rules.md).

## Roadmap

Release 1, done ([plan](docs/plans/release-1.md)):

1. A single npm channel.
2. A component showcase by category on the site: Typography, Layout, Forms, Actions, Display.
3. Three themes (Corporate, Nature, Quirky) alongside the default Base. A consumer ships one theme.
4. A theme playground with live preview and DTCG/CSS export.

Releases went out as npm minors 0.2.0 → 0.9.0; 0.7.0 added the Corporate, Nature and Quirky themes, 0.8.0 the accent colour role and 0.9.0 the hardening with its breaking changes. 1.0.0 removes the names 0.9.0 deprecated and is the first stable release (see the [CHANGELOG](CHANGELOG.md), the [migration guide](docs/migration-0.8-to-1.0.md) and [CONTRIBUTING](CONTRIBUTING.md)). The playground is site-only.

Release 2 ([plan](docs/plans/release-2.md), [design](docs/builder-spec.md)): **the Builder**, launched at `/build`. A guided, plain-language tool for building a design system: pick a look, choose colours, type, shape and spacing as named options beside a live preview of real pages, get readability problems explained and fixed, then leave with a share link, a printable style guide and one file per stack. It added RadioCard, Slider, ToggleGroup and AlertDialog to package 1.0.0. The gallery moved into Release 3; the Studio rebuild and more export formats are parked (D-165).

Release 3, current ([plan](docs/PLAN.md), [design](docs/release-3-spec.md), [runbook](docs/release-3-runbook.md)): **elements for every framework**. The components become web components that work in React, Vue, Angular and plain HTML, styled with plain CSS, with dark mode, density, real motion, about 45 new component families and seven page templates. `@puranderdua/ui` 1.x stays backward compatible until 2.0.0; 1.1.0 adds the new foundations.

## Develop

```bash
pnpm install
pnpm check                          # lint, tokens, types, tests, builds, Storybook
pnpm --filter docs storybook        # Storybook on :6006
```

| Path        | What                                         |
| ----------- | -------------------------------------------- |
| `tokens/`   | DTCG source                                  |
| `packages/` | the npm packages: `tokens`, `elements`, `ui` |
| `apps/site` | product site, Builder and showcase           |
| `apps/docs` | Storybook                                    |
| `docs/`     | plan, progress, decisions, evidence, notes   |

## Links

[Plan](docs/PLAN.md) · [Handoff](docs/HANDOFF.md) · [Builder design](docs/builder-spec.md) · [Progress and retro](docs/PROGRESS.md) · [Decisions](docs/DECISIONS.md) · [Changelog](CHANGELOG.md) · [Release 1 notes](docs/releases/v1.md) · [v0.1.0 release notes](docs/releases/v0.1.0.md) · [Clean-install evidence](docs/evidence/clean-install-2026-10-17.md)

MIT. Button is adapted from shadcn/ui (MIT); see [`docs/provenance/button.md`](docs/provenance/button.md).
