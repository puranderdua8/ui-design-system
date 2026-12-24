# @puranderdua/ui

Token-driven React components: `Text`, `Heading`, `Button`, `Link` and the layout set (`Container`, `Grid`, `Stack`, `Cluster`, `Section`, `Split`, `Sidebar`) and the form set (`Label`, `Field`, `Fieldset`, `Input`, `Checkbox`, `RadioGroup`, `RadioCard`, `Select`, `Slider`, `ToggleGroup`) and the overlay `AlertDialog` and the display set (`Card`, `Tabs`, `Banner`), and from 1.2.0 `Badge` and `Tooltip`. React 19 and Tailwind CSS v4 only.

## Badge and Tooltip

These two wrap web components from `@puranderdua/elements`. `foundations.css` already styles them.

```tsx
<Badge variant="success">Paid</Badge>
<Tooltip content="Hidden from lists, not deleted">
  <Button variant="secondary">Archive</Button>
</Tooltip>
```

- `Badge` variants: `neutral` (default), `accent`, `success`, `warning`, `info`, `danger`. The words carry the meaning, not the colour. A Server Component can render it.
- `Tooltip` shows a short hint on hover and focus; `placement` is `top` or `bottom`, and `onOpen` and `onClose` report what the user did. Its child must be focusable and pass `aria-describedby` to the control. Do not put links, or anything needed to finish a task, in the hint.
- The server renders the tooltip's shadow root with an inline `<style>`, so a content security policy must allow inline styles.

## Install

```bash
npm install @puranderdua/ui react react-dom tailwindcss
```

## Tailwind setup

Import Tailwind first, then the foundations (theme bridge and recipes, no token values), then exactly one theme (the token values). `foundations.css` already tells Tailwind to scan the package, so no `@source` line is needed (from 0.9.0). In your global CSS:

```css
@import "tailwindcss";
@import "@puranderdua/ui/foundations.css";
@import "@puranderdua/ui/themes/base.css";
```

### Supported CSS setups

- **Import order.** Tailwind, then `foundations.css`, then one theme. If you reset Tailwind's default palette (`@theme { --color-*: initial; }`), put the reset **before** the package imports. After them it deletes every `bg-ds-*`, `text-ds-*` and `rounded-ds-*` utility without an error.
- **No `prefix()`.** `@import "tailwindcss" prefix(tw)` is not supported: the package's classes are written without a prefix and the build fails.
- **Your own CSS and cascade layers.** Tailwind v4 puts utilities and the package's recipes in cascade layers, so an unlayered rule of yours (`button { padding: 0 }`) beats every component class. Put your rules in a layer (`@layer base { … }`, or a layer you declare after `components`) when you want the components to win.
- **Printing.** In print the dark tones (inverse, brand, gradient) fall back to dark text on white, and the checked Checkbox, selected Radio and Button keep their fill (`print-color-adjust: exact`).

If your setup cannot see `foundations.css`'s own `@source` (older Tailwind tooling), add it yourself. The path is relative to the CSS file that contains it, and the package's location depends on your package manager's layout:

| Setup                                | `@source` (CSS file in `src/`)                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| npm, yarn classic, pnpm (single app) | `../node_modules/@puranderdua/ui/dist`                                                 |
| Monorepo, dependencies hoisted       | the path to the root `node_modules`, e.g. `../../../node_modules/@puranderdua/ui/dist` |
| Yarn Plug'n'Play (no `node_modules`) | use `nodeLinker: node-modules`; there is no folder to scan otherwise                   |
| Package in the same workspace        | `../../packages/ui/dist` (build it first)                                              |

You can also point `@source` at the whole package folder (`@source "../node_modules/@puranderdua/ui"`): it scans a little more but survives a change in the `dist` layout.

**Verify it worked.** Build your app and search the built CSS for a class only the package uses, for example `ds-focus-ring` or `text-ds-control-md`. If it is missing, the `@source` path points at the wrong folder (Tailwind does not warn about a path that matches nothing).

```bash
grep -l "ds-focus-ring" .next/static/css/*.css   # Next.js; use your build output folder
```

## Rules to know

- **Bundle cost (R02).** Components merge `className` through `cn()`, which is `tailwind-merge` plus `clsx`. In a client bundle that imports any component this is about 10 KB gzip (measured: a `Text`-only import is 30.9 KB minified, 9.8 KB gzip, of which `tailwind-merge` is 28.3 KB minified). shadcn/ui pays the same cost. Server Components render on the server and ship none of it; the cost is paid once per client bundle, not once per component. It buys correct overrides: your `className` wins over the component's class on the same property.
- **Field `id` is the control's id.** `<Field id="email">` sets the id of the input inside, not of the wrapper `div`; label, description and error are wired to it. `Fieldset`'s `id` is the fieldset's own. One control with one label is a `Field`; a group of controls is a `Fieldset` (a `RadioGroup` inside a `Field` warns in development).
- **Errors and focus are yours.** `Field` and `Fieldset` announce an `error` and mark the control invalid. An error summary and moving focus to the first invalid control after a failed submit are the app's job; the site's signup form is a worked example.
- **Overlays and themes.** Overlays render in `document.body` through `ScopedPortal`, which re-applies the nearest `ThemeScope`. Do not portal into a scope element yourself. Right-to-left needs `dir` on `ThemeScope` or a `DirectionProvider` (see Theme scopes and portals below).
- **CSS setup.** Import order, no `prefix()` and unlayered CSS are covered under "Supported CSS setups".
- **Development warnings.** In development the package warns once per message about a `RadioGroup` inside a `Field`, a control with its own `id` inside a `Field`, a `Split` without exactly two children, and a `Grid` given both `cols` and `minItemWidth` from JavaScript. Production builds are silent. Upgrading from 0.8: see `docs/migration-0.8-to-1.0.md` in the repository.

## Themes

| Theme       | Import                                 | Fonts                            | Since |
| ----------- | -------------------------------------- | -------------------------------- | ----- |
| `base`      | `@puranderdua/ui/themes/base.css`      | Inter                            | 0.2.0 |
| `corporate` | `@puranderdua/ui/themes/corporate.css` | IBM Plex Sans                    | 0.7.0 |
| `nature`    | `@puranderdua/ui/themes/nature.css`    | Fraunces (headings), Nunito Sans | 0.7.0 |
| `quirky`    | `@puranderdua/ui/themes/quirky.css`    | Bricolage Grotesque              | 0.7.0 |
| `aurora`    | `@puranderdua/ui/themes/aurora.css`    | Sora (headings), Manrope         | 1.1.0 |

Import exactly one theme CSS file; that is all a consumer ships. Themes name their fonts in `--ds-font-family-heading|body` but do not load them: load the fonts in your app (for example with `next/font`; snippets in the repo's `docs/themes.md`).

**Since 1.1.0** every theme has a dark mode (`data-ds-mode="light" | "dark" | "system"`), any region takes a density (`data-ds-density="compact" | "comfortable" | "spacious"`), and the tokens add colour roles, springs, corner steps and a fluid `hero` type role. A custom theme made for 1.0.x needs no change. Details are in the repo's `docs/themes.md`.

**Live switching** (a theme switcher, Storybook, a playground): every theme also ships as `@puranderdua/ui/themes/<name>.json`, a fully resolved map `{ vars, refs }`. Apply `vars` as inline CSS custom properties on `<html>` (or a scope element) to switch themes without loading another stylesheet. `@puranderdua/ui/contrast-pairs.json` lists the WCAG pairs each theme must pass.

## Use

```tsx
import { Button, Heading, Text } from "@puranderdua/ui";

export const Hero = () => (
  <section>
    <Heading variant="h1">Hello</Heading>
    <Text variant="lead">A design system built from tokens.</Text>
    <Button variant="primary" size="md">
      Get started
    </Button>
  </section>
);
```

- `Text`: `variant` body | lead | caption | label; `as` p | span | div | label.
- `Heading`: `variant` display | h1 | h2 | h3; `as` h1 to h6.
- `Button`: `variant` primary | secondary; `size` xs | sm | md | lg | xl (`Input` and `SelectTrigger` take the same sizes); `asChild`; `type="button"` by default.
- `Link`: `variant` inline (always underlined) | standalone (underlined on hover and focus); `asChild` (for `next/link`); `external` adds `target="_blank"`, `rel="noopener noreferrer"`, an icon and a hidden hint, "(opens in a new tab)" by default; set `externalLabel` to translate it.

Layout (0.3.0), all with a typed `as`. `Grid`, `Stack` and `Cluster` add `role="list"` to a `ul` or `ol`:

- `Container`: `size` sm to xl | full; `gutter`.
- `Grid`: `cols` or `minItemWidth` (auto-fit); `gap`. Both follow the Grid's own width (container queries), not the viewport. A `cols` Grid renders a wrapper `div` (the `@container`) around the grid; `as`, `ref`, `role`, `className` and other props stay on the grid itself.
- `Stack`: vertical flow with `gap`, `align`. `Cluster`: wrapping row with `gap`, `justify`, `align`.
- `Section`: `tone` canvas | subtle | inverse | brand; padding from tokens; `contentWidth` adds an inner `Container` of that size (`contentProps` goes on it).
- `Split`: two columns 1:1, 1:2 or 2:1; stacks when its container is too narrow (not the viewport). Put padding on an inner element so the ratio stays exact.
- `Sidebar`: `sidebar` slot, `sidebarSide`; the content wraps below the aside when it would be narrower than half the row. DOM order is visual order: for `sidebarSide="end"` the content comes first and the aside after it (stacked, the aside is below). `sidebarProps` goes on the aside (`className`, `aria-label`, `id`) and `contentProps` on the content column; name each aside when a page has more than one.

Forms (0.4.0). The controls are client components; a Server Component page can still import them:

- `Field`: wraps one control with `label`, `description`, `error` and `required`; wires ids, `aria-describedby` and `aria-invalid` to the control inside it. `layout="inline"` puts the control first and the label beside it (a Checkbox).
- `Fieldset`: wraps a group of controls (`RadioGroup`, a list of checkboxes) in `<fieldset>` and `<legend>` with `description`, `error` and `required`. A `RadioGroup` takes its name, invalid and required state from it. Do not put a `RadioGroup` in a `Field` (it warns in development).
- `Label`: the label text style, with an optional required marker. `Input`: `size` xs | sm | md | lg | xl; invalid and disabled states.
- `Checkbox`: checked, indeterminate, invalid, disabled. `RadioGroup` with `RadioGroupItem`: arrow keys move between items. Both keep a 16px visual with a pointer target of at least `control.target-min` (24px, WCAG 2.2 SC 2.5.8) through the `.ds-hit-area` recipe.
- `Select` with `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator`: `SelectContent` takes a `container` so the list renders inside a themed scope.

Added in 1.0.0 (client components, themed with existing roles):

- `Slider`: one value or a range. `showValue` shows the value as an `<output>`, `formatValue` formats it, `aria-valuetext` (string or function) gives a spoken value, `thumbLabels` names each thumb of a range. Name it with `Field`.
- `RadioCard`: a card that is the radio; use it inside `RadioGroup` in a `Fieldset`. Props `label`, `description`, `media`. The selected card has a heavier border and a check mark.
- `ToggleGroup`, `ToggleGroupItem`: segmented toggles, `type` single | multiple, arrow keys.
- `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`: a confirm dialog that portals through `ScopedPortal` (keeps the theme; `container` wins). Action and Cancel need a `children` label.

**Field or Fieldset?** One control with one label: `Field`. A group of related controls (radio group, list of checkboxes) with one question: `Fieldset`.

Display (0.6.0):

- `Card`: `variant` outline | raised | accent; `as` div, article, section, li, aside. Parts: `CardMedia`, `CardHeader`, `CardTitle` (a `Heading`; set `as` to fit the page outline), `CardDescription`, `CardContent`, `CardFooter`. A raised Card restores the base colour roles, so it is readable inside an inverse or brand `Section`.
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`: arrow keys, Home/End, `activationMode` automatic | manual, `orientation`.
- `Banner`: full-screen hero. `height` screen | tall, `justify` start | center (position on the column's main axis), `contentWidth` (a `ContainerSize`, default `lg`), `tone` canvas | brand | inverse | gradient. `media` takes any `<img>` (object-cover) under a scrim (`scrim` strong | medium; the scrim is contrast-checked per theme over white). `video={{ src, poster, type?, pauseLabel?, playLabel? }}` plays muted and looped; with `prefers-reduced-motion` only the poster shows, and a pause/play button is always visible.

Theme scopes and portals (0.5.0):

- `ThemeScope` takes `theme` (a name, written to `data-ds-theme`), `vars` (the `vars` map from `themes/<name>.json`) and an optional `dir` (`"ltr"` or `"rtl"`), and applies them to a subtree.
- Dark mode: pass `darkVars` (`dark.vars` from the same JSON) and `mode` (`"light"`, `"dark"` or `"system"`), written to `data-ds-mode`. Portals keep it. Without React, put `data-ds-theme`, `data-ds-mode` and `dir` on any element; a small script that applies a stored mode before first paint is in `docs/themes.md` in the repository.
- Overlays portal to `document.body`, not into the scope, so an ancestor with `overflow` or `transform` cannot clip them. `ScopedPortal` re-applies the nearest scope there (`data-ds-theme`, the vars, `dir`) and the raised surface tone, so an open `Select` list keeps the theme. Use it for your own portals too: `<ScopedPortal>…</ScopedPortal>` renders its children into `body` inside a `display: contents` wrapper, or `<ScopedPortal asChild>` puts the scope on its single child. An explicit `container` prop on a portal component wins. `usePortalContainer()` returns `document.body` in the browser and `null` while rendering on the server or hydrating; it never returns a scope element, and `null` only ever means "not available yet, render no portal".
- Right-to-left: Radix components (Tabs, RadioGroup, Select) assume `ltr` unless told, even on a page with `<html dir="rtl">`. Give `ThemeScope` a `dir`, or wrap the app in `DirectionProvider` (`<DirectionProvider dir="rtl">`) and set `dir` on `<html>`; the arrow keys then follow the reading direction.
- Stacking uses the shared layer scale (`--ds-layer-*`, `.ds-layer-*`: base, sticky, dropdown, overlay, modal, toast, tooltip, skip-link). Use these recipes, not raw `z-*`.
- Accent (0.8.0): a `color.accent` scale in every theme and two roles, `text.accent` and `accent.border` (utilities `text-ds-accent`, `bg-ds-accent-border`, `border-ds-accent-border`), re-mapped in every tone. `Tabs` marks the active tab with it and `Card` takes `variant="accent"`. Custom themes must define the accent tokens (see the CHANGELOG).
- `Section` tones (`.ds-tone-*`) re-map the colour roles in scope, so links, focus rings and controls stay readable on inverse and brand surfaces. Tones do not nest.

Type a `ref` from the same element you pass to `as`, and prefer callback refs.

Icons come from `lucide-react` (a dependency). MIT. Button is adapted from shadcn/ui (MIT).
