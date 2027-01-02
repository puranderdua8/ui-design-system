# Changelog

## Unreleased

- `@puranderdua/elements`: `npx @puranderdua/elements check [paths]` finds what breaks the system in JSX, TSX and HTML files: raw colours and arbitrary values, unknown `ds-*` tags, attributes and values, raw controls, icon-only controls without a name, layout animation and raw `z-index`. A `ds-allow <rule>: <reason>` comment on the line above is an exception. The package now depends on `@babel/parser` and `parse5`.

- `@puranderdua/elements`: a command line, `npx @puranderdua/elements`, with `find`, `show`, `tokens`, `template` (lists none yet) and `init`. It needs Node 22 or later. The manifest gains an example, search words and keyboard notes for each component, and `ds.react.Badge`; an attribute's type lists its values instead of naming a type.
- `@puranderdua/elements`: `custom-elements.json` gains `ds.react`, three lines of guidance (`when`, `notWhen`, `pairsWith`) for each React component of `ui`.

## ui 1.2.0, tokens 0.1.0, elements 0.1.0 — not yet released

Three packages (D-170). The first release of the web components. It only adds to the public API of `ui`.

**Migration:** nothing is required.

- `@puranderdua/ui` adds `Badge`, a React wrapper around `ds-badge`. A Server Component can render it.
- `ui` now depends on `@puranderdua/elements` (exact version).
- `foundations.css` also holds the element styles, in the `components` layer, so your utility classes win over them. They select `ds-*` tags only, so existing pages do not change.
- A property of an element set to `undefined` or `null` removes its attribute.

- New `@puranderdua/tokens` 0.1.0: the theme CSS and JSON files, `layers.css`, `defaults.css` and `contrast-pairs.json`.
- New `@puranderdua/elements` 0.1.0: `ds-button` and a first `ds-tooltip`, `styles.css` and `custom-elements.json`.
- `elements` also has `ds-stack`, `ds-text` and `ds-badge`, styled by `styles.css` alone, and the attribute types of every tag in `@puranderdua/elements/attributes.js`.
- `elements` also has `ds-field` and `ds-input`, around a real `<label>` and `<input>`; a field also wires a plain `<select>` or `<textarea>`.
- `@puranderdua/ui` now depends on `@puranderdua/tokens` and copies its files. Its `exports` paths and published files are unchanged.

## 1.1.0 — 2026-12-22

The foundations release: dark mode, density, more sizes, new colour and motion tokens and a fifth theme. It only adds to the public API; a light page looks as it did in 1.0.1.

**Migration:** nothing is required. A custom theme made for 1.0.x keeps working without edits: every new token has a default, in the built theme files and in `foundations.css`. See [Upgrading a custom theme to 1.1.0](docs/themes.md#upgrading-a-custom-theme-to-110).

**Deprecated:**

- The `.ds-field-roles` and `.ds-field-primary` classes of 1.0.1. The components use the `input.*` roles instead. The classes still work and are removed in 2.0.0.

**Added:**

- A fifth theme, **Aurora** (`themes/aurora.css` and `.json`), in light and dark, with its own springs, tempo and corners. Fonts: Sora and Manrope.
- Dark mode in all four themes: set `data-ds-mode="dark"` on the page or an element. `themes/<name>.json` gains `dark.vars` and `dark.refs`. A light page looks as before.
- `data-ds-theme` and `data-ds-mode` (`light`, `dark`, `system`) work on any element, without React, nested in any order. `themes/<name>.css` now matches `[data-ds-theme="<name>"]`.
- `ThemeScope` takes `mode` and `darkVars`, and `ScopedPortal` carries the mode. `ThemeMode` type. As in 1.0.x, a scope applies only its own `vars`: the theme stylesheets leave it alone, so what the `vars` leave out, your `:root` rules included, is inherited.
- A script, to copy from `docs/themes.md`, that applies a stored mode before first paint.
- Colour roles, in light and dark: tonal and danger actions, soft accent, success, warning, information, a muted surface, six chart colours (kept apart for the three common colour-vision deficiencies) and `input.fg`, `input.fg-muted`, `input.accent`, `input.accent-fg`. All have defaults, so an older theme gets them.
- `.ds-state-layer`: one hover, focus, press and drag layer for a filled control, from the `state.layer.*` tokens.
- Springs: `--ds-motion-spring-{spatial,effects}-{fast,normal,slow}` (a `linear()` easing) and `…-duration`, built from `spring.*` stiffness and damping tokens. Corporate, Nature and Quirky have their own.
- `--ds-motion-tempo`, which multiplies every transition duration (1 by default, so timings are unchanged), and `--ds-motion-travel`, which is 0 under reduced motion.
- `size` `xs`, `lg` and `xl` on `Button`, `Input` and `SelectTrigger`.
- A fluid `hero` type role (`.ds-type-hero`).
- Radius roles `detail`, `overlay` and `feature`, and the `.ds-nest` / `.ds-nest-inner` nested-corner recipe.
- `data-ds-density` (`compact`, `comfortable`, `spacious`) on any element. `ThemeScope` takes `density`; `ThemeDensity` type.
- Muted text and borders are raised under `prefers-contrast: more`.

**Changed:**

- Fields (`Input`, `Select`, `RadioGroupItem`, `RadioCard`, `ToggleGroup`) take their text and selection colours from the `input.*` roles. These follow the `on-raised.*` roles that 1.0.x fields read, so an app that re-colours those keeps its fields unless it sets `--ds-input-*`. An override of an `on-raised` role on an element with neither `data-ds-theme` nor `data-ds-mode` no longer reaches fields there. Inside a dark surface their outline now follows the tone.
- A plain element with `data-ds-theme` declares that theme again, so a `:root` rule of yours does not reach inside it: write it for `:root, [data-ds-theme]`.
- `contrast-pairs.json`: roles checked on some tones only are listed in a new `scopedRoles` key, each with its contexts in `on`, and `distinct` names colours that must stay apart. `roles` keeps its 1.0 meaning.
- Each `themes/<name>.css` is about 0.8 KB larger gzipped (4.9 to 5.7 KB for Base), for the mode switch.
- In `themes/<name>.css`, `[data-ds-mode="light"]` now sets only the mode. It no longer repeats the whole theme on that element, so it keeps the theme around it. The `:root` values have no specificity, so your own `:root` rule wins even if it comes before the import.
- `contrast-pairs.json`: a role may name a second colour in `or`; the check passes if either one meets the minimum.

**Fixed:**

- A `canvas` or `subtle` `Section` (or `Banner`) nested inside an `inverse`, `brand` or `gradient` surface kept the outer tone's light text, links, focus ring and actions on its own light fill. It now uses the base roles. Surfaces that are not nested in a dark tone are unchanged.

## 1.0.1 — 2026-12-17

A patch for one bug in 1.0.0. No API, token or theme change; nothing to do when upgrading.

**Fixed:**

- Fields were unreadable inside an `inverse`, `brand` or `gradient` surface. The tone re-points the text, muted text and control border roles to light values, but a field keeps its light fill, so text typed into an `Input` was white on white (1:1). `Input`, `Select`, `RadioCard`, `ToggleGroup` items and the `RadioGroupItem` dot and border now use the base look of those roles on their own fill, and the radio dot and the selected `RadioCard` keep the base action colour. A pressed `ToggleGroup` item, `Checkbox` and `Slider` already read on every tone and are unchanged. The focus ring still follows the surface.
- The contrast matrix now checks text, muted text, control border and the checked colour on the field fill (`input.bg`) in every theme, which is the pair that was missing.

Custom themes need no change: the fix reads the existing `on-raised` roles and adds no token.

## 1.0.0 — 2026-11-16

The first stable release. It is 0.9.0 with the deprecated names removed, plus four new components; the public API is the contract in [`docs/versioning.md`](docs/versioning.md) and the upgrade steps from 0.8 are in [`docs/migration-0.8-to-1.0.md`](docs/migration-0.8-to-1.0.md).

**Removed (deprecated in 0.9.0, D-089):**

| Component | Removed     | Use            |
| --------- | ----------- | -------------- |
| `Section` | `container` | `contentWidth` |
| `Banner`  | `container` | `contentWidth` |
| `Banner`  | `align`     | `justify`      |
| `Sidebar` | `side`      | `sidebarSide`  |

The development warning that came with these names is gone too. TypeScript reports the old names as errors; plain JavaScript ignores them.

**Added (four client components, D-148; token-driven, no new colour role, so custom themes need no change):**

- `Slider`: horizontal, single value or a range, on `@radix-ui/react-slider`. `showValue` renders the value as an `<output>`; `formatValue` formats it; `aria-valuetext` is a string or a function; `thumbLabels` names each thumb of a range. Wrap it in `Field` to name and describe it. Thumbs keep a 24px target.
- `RadioCard`: a radio the whole card selects, for use inside `RadioGroup` in a `Fieldset`. `label`, optional `description` and `media`; the selected card has a heavier border and a check mark, so selection is not shown by colour alone.
- `ToggleGroup` and `ToggleGroupItem`: segmented toggles, `type="single"` or `"multiple"`, arrow-key navigation, on `@radix-ui/react-toggle-group`. Pressed items are filled with the primary colour and a heavier border (an outline in forced colours).
- `AlertDialog` with `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction` and `AlertDialogCancel`: a modal confirm dialog on `@radix-ui/react-alert-dialog`. The scrim and panel render through `ScopedPortal`, so the dialog keeps the nearest `ThemeScope`'s theme, direction and raised tone; an explicit `container` wins. `AlertDialogAction` and `AlertDialogCancel` use the Button styles and need a visible `children` string.
- The `.ds-border-selected` recipe also matches `data-state="on"` (ToggleGroup items).

**Dependencies:** `@radix-ui/react-slider`, `@radix-ui/react-toggle-group` and `@radix-ui/react-alert-dialog` (individual packages, not the `radix-ui` umbrella).

Also added:

- Development warnings (once per message, silent in production) for `Split` without exactly two children and for `Grid` given both `cols` and `minItemWidth` from JavaScript.
- Storybook Docs pages: a props table generated from the types, and a usage and accessibility note on every component page. `CONTRIBUTING.md`.
- The package README has a "Rules to know" section: the cost of `cn()` (`tailwind-merge`, about 10 KB gzip in a client bundle, R02), the `Field` id rule, errors and focus being the app's job, overlays and themes, CSS setup.

**Migration:** upgrade to 0.9.0 first and fix every `@puranderdua/ui:` warning, then to 1.0.0. No token or CSS changes; three Radix dependencies are added for the new components.

## 0.9.0 — 2026-11-16

0.9.0 is the last release that may break before 1.0.0. This section lists the public-API changes from MH2 (H11–H19). Renamed props keep working for this release and log a development warning once per prop; **they are removed in 1.0.0** (D-089).

**Renamed (old name works in 0.9.0, removed in 1.0.0):**

| Component | Old prop    | New prop       | Note                                                                                                  |
| --------- | ----------- | -------------- | ----------------------------------------------------------------------------------------------------- |
| `Section` | `container` | `contentWidth` | A `ContainerSize`. `container` is now only the portal element (`SelectContent`).                      |
| `Banner`  | `container` | `contentWidth` | Default stays `lg`.                                                                                   |
| `Banner`  | `align`     | `justify`      | Position of the content on the column's main axis; same name as `Cluster`'s `justify`.                |
| `Sidebar` | `side`      | `sidebarSide`  | `start` or `end`. The `data-side` attribute is unchanged. `side` no longer clashes with Radix `side`. |

**Removed (no replacement period; they were never documented):**

- `sidebarClassName` on `Sidebar`: use `sidebarProps={{ className }}`.
- Public style exports `checkboxClasses`, `radioGroupItemClasses`, `tabsClasses`, `tabsListClasses`, `tabsTriggerClasses`, `tabsContentClasses`, `selectTriggerVariants`, `bannerVariants` and `cardVariants`. They only worked on Radix markup or one component's inner markup. Pass `className` to the component, or use `ButtonProps["variant"]`-style types. The public style exports are now the five `*Variants` cva functions: `textVariants`, `headingVariants`, `buttonVariants`, `linkVariants`, `inputVariants`.
- `SelectScrollUpButton`, `SelectScrollDownButton` and the `SelectScrollButtonProps` type: `SelectContent` renders them.
- The `BannerVideoProps` type (the component was never exported). `BannerVideoSource` stays.
- `Grid` with both `cols` and `minItemWidth` is now a type error (the second was silently ignored).

**Added:**

- Variant types: `TextVariant`, `ButtonVariant`, `ButtonSize`, `LinkVariant`, `InputSize`, `SelectTriggerSize`, `CardVariant`, `BannerHeight`, `BannerJustify` (`HeadingVariant`, `BannerTone` and `BannerScrim` already existed).
- Props for inner elements: `Section` and `Banner` `contentProps` (the inner `Container`), `Banner` `layerProps` (the content layer), `Sidebar` `contentProps` (the content column), `Field` `rowProps` (the inline row, with `data-slot="field-row"`).

**Changed:**

- `CardTitle` and `CardDescription` have their own `data-slot`: `card-title` and `card-description` (they were `heading` and `text`). A selector on `[data-slot="heading"]` or `[data-slot="text"]` no longer matches inside a Card.

**Fixed:**

- `Grid` with `cols` collapsed to zero width inside a `Cluster` or a `Stack` with `align` other than `stretch`, and its `className` landed on the inner element. The outermost element now fills its parent (`w-full min-w-0`) and takes `className`, `style` and `data-*`; `as`, `ref`, `role`, `id` and `aria-*` stay on the grid element inside it. `cols` needs a definite width.
- `data-slot` is set after the props spread everywhere, so a caller can no longer overwrite it (`SelectGroup` and `SelectValue` did).
- `BannerVideo` (H18, R31) no longer starts on mount. The `<video>` has `preload="none"` and gets no `src` (or `<source>`) until it first comes into view or the visitor presses Play, because WebKit on Linux fetched the file despite `preload`. It plays only while it is in view (`IntersectionObserver`) and pauses when it leaves; scrolling back does not restart a video the visitor paused. A video Banner far below the fold downloads nothing until it is reached. A Banner at the top of a page plays as before, once the observer first reports it; without `IntersectionObserver` the video plays on mount, as in 0.8.0.

**Overlays, direction and form wiring (H14, H15; added to these notes after 0.9.0 was published, they were missing from the first version):**

- **Breaking: overlays no longer portal into the theme scope.** `SelectContent` renders in `document.body` (or in its `container` prop) through the new `ScopedPortal`, which re-applies the nearest `ThemeScope`'s `data-ds-theme`, vars, `dir` and the raised tone there (D-098). `usePortalContainer()` returns `document.body` in the browser and `null` on the server; it never returns a scope element. `ThemeScope` holds no state and is not a portal root any more. A test or style that looked for an open `Select` list inside the scope element must look in `body`.
- Added `ScopedPortal` (use it for your own portals; `asChild` puts the scope on the single child), `DirectionProvider` and a `dir` prop on `ThemeScope`. Radix components assume `ltr`: for a right-to-left page set `dir` on `ThemeScope` or wrap the app in `DirectionProvider`, and the arrow keys follow the reading direction.
- Added `menu.highlight-bg` and `menu.highlight-fg` (default aliases `accent.700` and white; four contrast pairs per theme) for the highlighted option in a `Select`; a custom theme may omit them.
- Forced colours: the active Tabs marker also has a border, the highlighted `Select` option is outlined and a disabled option uses `GrayText`.
- `Field`'s `id` is the **control's** id and wins everywhere inside the Field; a control that sets its own `id` inside a `Field` logs a development warning naming `<Field id>` (D-097). `Fieldset`'s `id` is the fieldset's own.

**Tokens and styling (H17):**

- New semantic tokens, all aliasing existing primitives so every theme resolves them: `icon.size.sm|md|dot`, `control.gap`, `control.font-weight`, `control.sm|md.line-height`, `menu.padding|offset|min-width`, `menu.item.padding-x|padding-y|padding-end`, `link.underline-offset`, `selection.marker-width`. Components use them instead of Tailwind's scale (`size-4`, `font-medium`, `py-1.5`, …), so a theme can change them. Bridge utilities: `size-ds-icon-*`, `font-ds-control`, `p-ds-menu`, `h-ds-marker` and others (see `docs/styling-rules.md`).
- **Custom themes need three new primitives:** `size.icon.sm`, `size.icon.md` and `size.menu.min` (the four shipped themes define them as 0.875rem, 1rem and 8rem). A theme exported from the playground before 0.9.0 must be exported again.
- `text-ds-control-sm|md` now also set `line-height` (1.5, unitless), so Button, Input, Select items and Tabs triggers no longer inherit it from where they sit.
- The Tabs marker fade uses the motion tokens and stops under reduced motion (`.ds-transition-marker`).
- `foundations.css` has a `@media print` block: dark tones print as dark text on white and checked Checkbox, selected Radio and Button keep their fill. It also scans its own folder (`@source "./"`), so the `@source` line in the README setup is no longer needed.
- Theme CSS selector is now `:root, [data-ds-mode="light"]` and sets `color-scheme: light`; `ThemeScope` and `ScopedPortal` set `color-scheme: light` inline (D-092, R28). Dark mode will add a `[data-ds-mode="dark"]` block without changing this shape.
- README documents the supported CSS setups: palette-reset order, no `prefix()`, unlayered CSS beats the components.

**Token source format (H17b, D-090, D-101):**

- The token sources in `tokens/` and the playground's exported files are now Design Tokens Format Module 2025.10: dimensions are `{ "value": 0.25, "unit": "rem" }` (`px` or `rem`), durations `{ "value": 100, "unit": "ms" }` (`ms` or `s`), colours `{ "colorSpace": "srgb", "components": [r, g, b], "alpha"?, "hex"? }`, and shadow layers hold those objects. The generated `themes/<name>.css` and `.json` are byte-identical to 0.8.0 plus the H17 additions; only the source shape changed.
- `font.letter-spacing.*` is a unitless `number` (a multiple of the font size, `-0.02`) because 2025.10 has no `em` unit; the build still writes `em`, so headings look the same.
- **A custom theme folder written in the old string form (`"0.25rem"`, `"#ffffff"`, `"100ms"`, `"-0.02em"`) no longer validates.** Convert it, or export it again from the playground. `pnpm tokens:check` names every value it rejects.

**Dependencies:**

- `tailwindcss` `^4.0.0` is a peer dependency (it was only in the install line).
- The `radix-ui` umbrella is replaced by `@radix-ui/react-slot`, `-checkbox`, `-radio-group`, `-select`, `-tabs` and `-direction` (same code and versions): consumers install 6 Radix packages instead of about 60 (D-093).

## Release 1 wrap-up — 2026-11-14 (site only, no package change)

`@puranderdua/ui` stays at **0.8.0**; nothing here is published to npm. The site's `/playground` can now **export** its theme: the four DTCG files for `tokens/themes/<name>/` (`color`, `dimension`, `effects`, `typography`) and a `<name>.css`, each with Copy and Download, plus Download all. A round-trip test writes an export into a scratch `tokens/themes/custom/` with a scratch resolver and runs `validate-tokens`, `build-tokens` and `contrast`. See `docs/releases/v1.md`.

## 0.8.0 — 2026-11-14

New **accent** colour role: a second voice beside the brand, for selection and highlight, never for the primary action. No API breaks; existing components keep their look except the `Tabs` active marker (below).

**New tokens that custom themes must define** (`validate-tokens` enforces this in this repo):

- `color.accent` scale, 50–900 (same steps as `brand`), in each theme's `color.json`.
- Semantic roles `text.accent` and `accent.border` in `tokens/semantic/color.json`, and `text-accent` and `accent-border` in each of `on-raised`, `on-inverse` and `on-brand` in `tokens/semantic/tone.json`. All `.ds-tone-*` recipes re-point the two vars.

**Migration:** copy the accent scale and tokens from `themes/base` into each custom theme and adjust values until `contrast-pairs.json` passes (200 pairs per theme, was 180: `text.accent` needs 4.5:1 and `accent.border` 3:1 on every tone).

**Added:**

- Themes: Base steel-blue, Corporate teal, Nature terracotta, Quirky coral accent. Quirky's `red` scale is now a crimson (the coral moved to `accent`).
- Tailwind bridge: `text-ds-accent`, `bg-ds-accent-border`, `border-ds-accent-border`.
- `Card` `variant="accent"`: a raised card with an accent outline (featured plan).

**Changed:**

- `Tabs`: the active label uses `text.accent` and the active bar `accent.border` (was `text` and `border.control`). Override with `className` if you want the old look.

## 0.7.0 — 2026-11-13

Three new themes: **Corporate**, **Nature** and **Quirky**, alongside the default **Base**. No component, token-contract or API changes, so there are no breaking changes and no migration steps.

**Added:**

- `themes/corporate.css|json`, `themes/nature.css|json`, `themes/quirky.css|json` (each in the package `exports` next to `themes/base.*`). Every theme defines the full token set and passes the WCAG contrast matrix in `contrast-pairs.json` (180 pairs per theme), and every component story passes axe under each theme.
- Fonts: Corporate uses IBM Plex Sans, Nature uses Fraunces (headings) and Nunito Sans (body), Quirky uses Bricolage Grotesque. Themes name the font in `--ds-font-family-heading|body` but **do not load it**; load the font in your app (for example with `next/font`, see `docs/themes.md`).

**Using a theme:** import `foundations.css` plus exactly one theme, for example `@import "@puranderdua/ui/themes/nature.css";`. To switch at runtime, apply the `vars` of `@puranderdua/ui/themes/<name>.json` as inline custom properties on `<html>` or a `ThemeScope`.

## 0.6.0 — 2026-11-12

Display components: `Card`, `Tabs`, `Banner`. No breaking changes to existing components.

**New tokens that custom themes must define** (`validate-tokens` enforces this in this repo):

- `on-raised.*` in `tokens/semantic/tone.json` (text, muted text, link, focus ring, control border, primary and secondary action roles), used by `.ds-tone-raised`.
- `surface.gradient-start` and `surface.gradient-end` in `tokens/semantic/color.json`, used by `.ds-tone-gradient`. Keep the end at least as dark as the start: the tone reuses the `on-brand` roles (light on dark).

**Migration:** copy these tokens from `themes/base` into each custom theme and adjust values until `contrast-pairs.json` passes. It now checks a `raised` and a `gradient` context (both gradient stops), and a per-theme scrim check for `Banner`.

**Added:**

- `Card` (`variant` outline | raised; `as` div, article, section, li, aside) with `CardMedia`, `CardHeader`, `CardTitle` (a `Heading`, `as` configurable), `CardDescription`, `CardContent`, `CardFooter`. Server-safe; `cardVariants` can be called from a Server Component.
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` (adapted from shadcn new-york-v4 on `radix-ui`): roving focus, arrow keys, Home/End, `activationMode`, `orientation`, triggers at least 32px. Client component.
- `Banner`: full-screen hero (`height` screen | tall, `align` start | center, `tone` canvas | brand | inverse | gradient, `as`, `container`), a `media` slot under an `overlay.scrim` layer (`scrim` strong | medium), and a `video` prop (`src`, `poster`, muted, looped, inline). The video part is a small client component: under `prefers-reduced-motion` only the poster shows, and a visible pause/play button is always offered (WCAG 2.2.2). `Banner` itself is server-safe.
- Tones `.ds-tone-raised` (a surface that restores the base roles inside an inverse or brand Section) and `.ds-tone-gradient`.

## 0.5.0 — 2026-11-11

Production-hardening release (milestone MH, findings in `docs/audits/2026-10-20-production-readiness.md`).

**Breaking (0.x minor):**

- `Sidebar side="end"` now renders the content first and the aside after it (DOM order is visual order, no `flex-row-reverse`). When the row wraps, the aside is below the content instead of above it.
- `Grid` with `cols` renders a wrapper `div` (the `@container`) around the grid element, so it follows its own width, not the viewport. `as`, `ref`, `role`, `className` and other props stay on the grid; `container.firstElementChild` is no longer the list.
- `Link`: the `focusable` prop is removed; `externalLabel` replaces the hard-coded hint text.
- New tokens that **custom themes must define** (`validate-tokens` enforces this in this repo): the tone roles in `tokens/semantic/tone.json` (`on-inverse.*`, `on-brand.*`, used by `.ds-tone-*`), and `control.target-min` (from primitive `size.target.min`). Layers are shared and not themed, so themes need nothing for them.
- `Section` tones (inverse, brand) re-map role variables through `.ds-tone-*` recipes instead of fixed text classes. Tones do not nest.

**Migration:**

1. Custom themes: copy the `on-inverse.*` and `on-brand.*` tokens and `size.target.min` from `themes/base`, then adjust values until `contrast-pairs.json` passes (it now checks every role in every tone).
2. `Sidebar side="end"`: check any CSS or test that assumed the aside comes first in the DOM; use `sidebarProps` for `aria-label` and `id`.
3. `Grid cols`: update selectors or tests that read the grid as the first child.
4. `Link`: delete `focusable`; pass `externalLabel` to translate "(opens in a new tab)".
5. Replace raw `z-*` utilities on overlays with the `.ds-layer-*` recipes (`cn()` replaces a raw `z-*` with a layer class).

**Added:**

- `ThemeScope` (applies a theme's vars to a subtree and is the portal container) and `usePortalContainer()`. `SelectContent` portals into the nearest scope (`container` still wins), falling back to `document.body`.
- Layer scale (`--ds-layer-*`, `.ds-layer-*`) shipped in `foundations.css`.
- Tone-aware roles and the `.ds-tone-canvas|subtle|inverse|brand` recipes; `contrast-pairs.json` gains contexts, roles and exclusions.
- `Fieldset` and `useFieldsetContext` (group of controls: `<fieldset>` + `<legend>`, description, error, required); `RadioGroup` reads it.
- `Field layout="inline"` (control first, label beside it, for a Checkbox).
- `Link externalLabel`; `useFieldContext` is exported; a `default` export condition.
- `.ds-hit-area`: Checkbox and RadioGroupItem keep a 16px visual with a 24px target.
- `Sidebar sidebarProps`.

**Fixed:**

- F01: `inputVariants`, `checkboxClasses`, `radioGroupItemClasses` and `selectTriggerVariants` can be called from a Server Component (moved to `*.styles.ts`; the barrel is unchanged).
- F13: `RadioGroup` invalid state comes through the group.
- F14: Checkbox icons follow `data-state`.
- F27: `Field description=""` no longer renders an empty described-by.
- F28: `aria-invalid` styles no longer override disabled (`aria-invalid:enabled:`).
- F02: focus ring and text on inverse and brand surfaces meet contrast.

## 0.4.0 — 2026-10-20

Added (forms):

- `Label`, `Field` (label, control, description, error, required marker; ids via `useId`, `aria-describedby`, `aria-invalid`) and `Input` (sm | md).
- `Checkbox` (checked, indeterminate, invalid, disabled) and `RadioGroup` + `RadioGroupItem`, adapted from shadcn/ui new-york-v4 on `radix-ui`.
- `Select` with `SelectTrigger` (sm | md), `SelectValue`, `SelectContent` (`container` prop for the Radix Portal), `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator` and scroll buttons, adapted from shadcn/ui new-york-v4.
- Form controls read the nearest `Field` for their id, `required`, invalid state and description.
- The build keeps `"use client"` on client components (one entry per component), so Server Components can import `Text`, `Heading`, `Field`, `Input` and the rest directly (D-065).

Breaking (0.x minor), both only in 0.3.0 for a few days:

- `Split`: the `reverse` prop is removed. Reordering columns visually breaks the keyboard focus order; reorder the children instead.
- `Sidebar`: the `collapseBelow` prop is removed. `Split` and `Sidebar` now wrap by the width of their container instead of the viewport, so they also stack correctly inside a narrow card, sidebar or dialog. Put horizontal padding on an inner element of a `Split` column so the 1:2 and 2:1 ratios stay exact.

Changed:

- `Grid`, `Stack` and `Cluster` set `role="list"` when rendered as `ul` or `ol` (Safari + VoiceOver drops list semantics after the Tailwind reset).
- `Button` and `Link` use the `.ds-transition` recipe, so they respect `prefers-reduced-motion`; `Button` uses `.ds-border`.
- `Link external` keeps a caller's `rel` tokens (for example `nofollow`) and adds `noopener noreferrer`.

## 0.3.0 — 2026-10-19

Added:

- Layout components: `Container`, `Grid`, `Stack`, `Cluster`, `Section`, `Split`, `Sidebar` (typed `as`, static variant maps, responsive, tokens only).
- Tokens `size.item.sm|md|lg` → `layout.item-min.*`, and `.ds-grid-fit-*` recipes for `Grid` auto-fit.
- `Link`: `variant` inline | standalone, `asChild`, `external` (new tab with icon and hidden hint), link colours from `text.link*`.
- Dependency `lucide-react` (icons).

No breaking changes to the components from 0.2.0. Custom themes written against 0.2.0 must add the three `layout.item-min.*` tokens (`validate-tokens` enforces this for themes in this repo).

## 0.2.0 — 2026-10-19

Breaking (0.x minor):

- `foundations.css` no longer carries token values. Import one theme as well: `@import "@puranderdua/ui/themes/base.css";` (D-056).
- `--ds-font-family-sans` and the `font-ds-sans` utility are gone; use `--ds-font-family-body` / `font-ds-body` (and `heading`).
- `control.radius` is replaced by `radius.control` (`--ds-radius-control`).
- The shadcn registry (`@puranderdua`, `ds-*` items) is retired. Install the npm package instead (D-055).

Added:

- Themes: `themes/<name>.css` and a resolved `themes/<name>.json` map for live switching; `base` is the only theme so far.
- Tokens and utilities for heading/body font families, elevation (shadows), motion (durations, easings), radius and border-width roles, layout (gaps, section padding, gutter, containers, sidebar) and colour roles (surface, text, border, input, feedback, overlay). New recipes `.ds-border*` and `.ds-transition*`.
- `contrast-pairs.json` export (44 WCAG pairs checked per theme).
- Package exports: `./themes/*.css`, `./themes/*.json`, `./contrast-pairs.json`.

Changed:

- `Button` takes `Slot` from the unified `radix-ui` package (dependency `radix-ui` replaces `@radix-ui/react-slot`); behaviour is unchanged.

## 0.1.0 — 2026-10-17

First release.

- `@puranderdua/ui`: `Text`, `Heading`, `Button` (React 19, Tailwind v4) and `foundations.css`, with typed props and exports.
- Token pipeline: DTCG primitives and semantics, built to CSS variables and JSON, with alias, duplicate, determinism and contrast checks.
- shadcn registry (`@puranderdua`): `ds-foundations`, `ds-types`, `ds-utils`, `ds-typography`, `ds-button` at `/r/v0.1.0/`.
- Portfolio site (`apps/site`), Playwright and axe tests, and Storybook (`apps/docs`).
