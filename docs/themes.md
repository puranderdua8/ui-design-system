# Themes

Five themes ship with `@puranderdua/ui`: **Base** (the default grey and Inter), **Corporate**, **Nature**, **Quirky** (D-053) and the flagship **Aurora** (D-190). A theme is only tokens: `tokens/themes/<name>/{color,dimension,effects,typography}.json`. Components never branch on the theme (D-048). Every theme defines Base's keys, except those with a [default](#token-defaults), which are optional; `pnpm tokens:check` fails on a missing or unknown key or a failing contrast pair.

> Status: **all five themes are final.** Aurora (S73) ships in 1.1.0. The other four (S30, S31) ship in 0.7.0. The maintainer reviewed Corporate, Nature and Quirky in Storybook on 2026-11-13 with no adjustments; every story passes axe under each theme.

## Upgrading a custom theme to 1.1.0

Nothing is required. A theme made for 1.0.x keeps working, both ways it can exist:

- **A theme folder built from this repo.** It does not list the new keys, and the build takes them from `tokens/defaults/`.
- **A CSS or JSON file generated before 1.1.0.** It has no value for the new variables, so the defaults in `foundations.css` apply.

It has no dark mode until it is rebuilt with 1.1.0: until then `data-ds-mode="dark"` leaves its colours light. To give it its own look in the new places, override any [default](#token-defaults), for example `spring.*` for motion or `radius.feature` for corners.

## Using a theme

Import `foundations.css` plus **one** theme file, and load the theme's fonts (the package ships no font files):

```css
@import "tailwindcss";
@import "@puranderdua/ui/foundations.css";
@import "@puranderdua/ui/themes/nature.css";
```

To switch at run time, apply the resolved var map from `@puranderdua/ui/themes/<name>.json` (`vars`) as inline CSS variables, for example with `ThemeScope`. Storybook does this with the **Theme** toolbar; portals (Select) stay themed because they portal to `body` through `ScopedPortal`, which re-applies the nearest `ThemeScope`'s theme, vars and direction (D-091).

## Attributes

`data-ds-theme`, `data-ds-mode`, `data-ds-density` and `dir` work on any element, in any framework, and nest in any order. No JavaScript is needed. Import the CSS of each theme the page uses.

```html
<html data-ds-theme="base" data-ds-mode="system">
  <body>
    <div data-ds-theme="nature">
      <div data-ds-mode="dark" dir="rtl">Nature, dark, right to left.</div>
    </div>
  </body>
</html>
```

| Attribute         | Values                                        | Without it              |
| ----------------- | --------------------------------------------- | ----------------------- |
| `data-ds-theme`   | a theme whose CSS is on the page              | the theme around it     |
| `data-ds-mode`    | `light`, `dark`, `system` (follows the OS)    | the mode around it      |
| `dir`             | `ltr`, `rtl` (the HTML attribute, no library) | the direction around it |
| `data-ds-density` | `compact`, `comfortable`, `spacious`          | the density around it   |

With several theme files imported and no `data-ds-theme` on `<html>`, the page takes the last one.

A plain element with `data-ds-theme` declares the whole theme again, so a rule of yours on `:root` (a brand colour, a `next/font` family) does not reach inside it. Write such a rule for `:root, [data-ds-theme]`, after the theme import. A `ThemeScope` is different: it applies its own `vars` and nothing else, and what they leave out is inherited. So a `ThemeScope` without the full map does not switch theme.

The attributes set variables. Paint the element with them (`background`, `color`, `font-family`), as a `Section` tone or your own CSS does. Do not put them on an element that has a `.ds-tone-*` class: the theme file would replace the roles the tone re-points. Put them on a wrapper.

### A stored mode, before first paint

To keep a visitor's choice across reloads, store `light`, `dark` or `system` under `ds-mode` and copy this script into `<head>`, before the stylesheets. It runs before anything is painted.

<!-- boot script -->

```html
<script>
  try {
    const mode = localStorage.getItem("ds-mode");
    if (mode === "light" || mode === "dark" || mode === "system")
      document.documentElement.setAttribute("data-ds-mode", mode);
  } catch {
    // Storage is blocked: the page keeps the mode in its markup.
  }
</script>
```

To change the mode later, set the attribute and `localStorage.setItem("ds-mode", mode)`. In a server-rendered React app the script changes `<html>` before hydration, so give `<html>` `suppressHydrationWarning`.

### React

`ThemeScope` writes the same attributes. To allow dark, pass `darkVars` (`dark.vars` from the theme JSON); `mode` needs it.

```tsx
<ThemeScope
  theme="nature"
  vars={nature.vars}
  darkVars={nature.dark.vars}
  mode="dark"
>
  {children}
</ThemeScope>
```

Without `mode` such a scope follows the `data-ds-mode` around it. A scope without `darkVars` is light, as before, also for a `data-ds-mode` element inside it. An open `Select` or `AlertDialog` keeps the mode of its `ThemeScope`.

**Overlays and plain wrappers.** An open `Select` or `AlertDialog` is moved to `<body>`, so it cannot see a `data-ds-mode` on a plain element such as `<div data-ds-mode="dark">`, with or without a `ThemeScope` inside that element. Set the mode on `<html>`, or wrap the part in a `ThemeScope` with `darkVars` and `mode`.

If you put a JSON map on your own element as inline variables, do not put a `data-ds-mode` element inside it: that element takes the colours of the theme CSS around the map. `ThemeScope` does not have this limit.

## Token defaults

A token added after 1.0.0 goes in `tokens/defaults/`, so that a theme written before it keeps working (D-095, D-183).

| In `tokens/defaults/` | It is               | A theme                                             |
| --------------------- | ------------------- | --------------------------------------------------- |
| A raw value           | a default primitive | may define the same key, with the same `$type`      |
| An alias              | a new role          | does not list it; it follows the theme's primitives |

A theme still fails validation if it lacks a Base key that has no default, or defines a key that neither Base nor the defaults have.

The build puts the defaults in two places:

- Each `themes/<name>.css` and `.json` built from source holds every default, with the theme's own value where it overrides one.
- `foundations.css` holds them in `@layer theme.ds-defaults`, on `:root`. This covers a theme file generated before the token existed: it has no value for it, so the default applies. Anything outside the layer beats it: a theme file, your own `:root` rule, or a rule in one of your Tailwind layers.

One limit: a role in the layer is resolved on `:root`. An older JSON map applied to a part of the page does not re-resolve it there; a map built with the role in it does.

## Dark mode

Every theme has a dark mode, built from its own palette. Put `data-ds-mode="dark"` on the page or on any element:

```html
<html data-ds-mode="dark"></html>
```

`tokens/modes/dark.json` lists only the roles that change and points them at other steps of the theme (D-184). A role it does not list keeps its light value, so the brand and inverse tones are dark surfaces in both modes. Each `themes/<name>.css` holds both values of those roles and a switch that the attribute flips, with `color-scheme`; each `themes/<name>.json` gets `dark.vars` and `dark.refs`, to be applied over `vars`. The `vars` of the map are what they were before, and so is the look of a light page.

A default primitive that only dark mode uses (`color.red.300`, the dark chart colours) is written with the dark values, not in the light block. A theme may override it like any default.

## Colour roles and state layers

Each role is a `--ds-*` variable with a light and a dark value. None has a component yet except the `input.*` roles.

| Role                                    | For                                                           |
| --------------------------------------- | ------------------------------------------------------------- |
| `action.tonal.bg`, `.fg`                | a quiet filled action                                         |
| `action.danger.bg`, `.fg`               | a destructive action                                          |
| `accent.bg`, `.fg`                      | a soft accent chip or block                                   |
| `feedback.success`, `.warning`, `.info` | status messages: `fg`, `border`, `bg` (as `feedback.danger`)  |
| `surface.muted`                         | a fill one step past `surface.subtle`                         |
| `viz.1` to `viz.6`                      | chart series                                                  |
| `input.fg`, `.fg-muted`                 | text on a field's fill, whatever tone is around the field     |
| `input.accent`, `.accent-fg`            | a selection mark on a field's fill (radio dot, selected card) |

The `input.*` text and mark roles follow the roles a raised surface uses (D-191): `input.fg` is `on-raised.text-primary`, `input.fg-muted` is `on-raised.text-muted`, `input.accent` and `.accent-fg` are `on-raised.action.primary.bg` and `.fg`. So an app that re-colours those roles keeps its fields, as in 1.0.x. Override `input.*` to change fields only. They are re-read on `:root` and on any element with `data-ds-theme` or `data-ds-mode`: if you override an `on-raised` role on some other element, set the matching `--ds-input-*` there too.

Status, chart and danger colours are for the canvas, subtle, raised and muted surfaces. The inverse, brand and gradient tones do not re-point them, and the matrix does not check them there.

The chart colours stay apart for normal vision, protanopia, deuteranopia and tritanopia: `scripts/contrast.mjs` simulates each and needs every pair at least 0.1 apart in OKLab. Do not rely on colour alone all the same: label the series.

**State layer.** `.ds-state-layer` lays the content colour over an element's fill: 8% on hover, 10% on keyboard focus, 10% while pressed, 16% while dragged (`[data-dragged]`), from the `state.layer.*` tokens. A disabled control gets none. Use it on a fill with one colour, in place of hover and pressed colour tokens.

## Sizes, corners, density and contrast

**Control sizes.** `Button`, `Input` and `SelectTrigger` take `size` `xs`, `sm`, `md` (default), `lg` or `xl`, from `control.<size>.*`. No size goes under the 24px target.

**Hero type.** `.ds-type-hero` (or `text-ds-hero`) is the one fluid role: from `font.size.hero-min` to `hero.max-size` with the width of its container, or of the viewport where there is none.

**Corners.** `radius.detail`, `radius.overlay` and `radius.feature` (`rounded-ds-detail` and so on) join `control`, `card` and `pill`. For a box inside a box, put `.ds-nest` on the outer and `.ds-nest-inner` on the inner: the inner radius is the outer radius minus the padding. `--ds-nest-radius` and `--ds-nest-padding` on the outer change both.

**Density.** `data-ds-density` scales control heights, control and menu item padding, gaps, section padding and the gutter: `compact` by `density.compact` (0.875), `spacious` by `density.spacious` (1.125). Text sizes, icons and hit areas do not change. The scale is applied by the Tailwind utilities (`h-ds-control-md`, `gap-ds-gap-md`) and the components. In your own CSS, multiply too: `calc(var(--ds-layout-gap-md) * var(--ds-density-scale, 1))`. `ThemeScope` takes `density`, so that an open `Select` keeps it; a portal cannot see the attribute on a plain element.

**More contrast.** Under `prefers-contrast: more`, muted text takes the text colour of its surface, and borders and field outlines take it too. It works in every theme, mode and tone, with nothing to set.

## Motion

**Springs.** A spring is a stiffness and a damping ratio, in `spring.<kind>.<speed>.*`. There are two kinds, each `fast`, `normal` and `slow`:

- `spatial` moves and resizes things. A damping ratio under 1 overshoots.
- `effects` drives colour and opacity. Its damping ratio is 1, so it never overshoots; the build rejects another.

The build writes each spring as `--ds-motion-spring-<kind>-<speed>`, a `linear()` easing within 1% of the spring, and `--ds-motion-spring-<kind>-<speed>-duration`, its settling time. The stiffness and damping stay readable as `--ds-spring-*` for an animation library. These variables are built from the tokens: changing a `--ds-spring-*` variable at run time does not change the curve.

**Character.** A theme has a character through the springs it overrides: Base is moderate, Corporate crisp (no bounce), Nature slow, Quirky expressive (spatial springs overshoot).

**Tempo.** `--ds-motion-tempo` (1 in every theme) multiplies every duration; above 1 is slower. The `.ds-transition` classes apply it. In your own rule, multiply too.

**Travel.** `--ds-motion-travel` is 1, and 0 when the reader asks for reduced motion. Multiply every distance you move by it, so nothing changes position and the new state still arrives:

```css
.panel {
  translate: 0 calc(1rem * var(--ds-motion-travel));
  opacity: 0;
  transition:
    translate
      calc(
        var(--ds-motion-spring-spatial-normal-duration) * var(--ds-motion-tempo)
      )
      var(--ds-motion-spring-spatial-normal),
    opacity
      calc(
        var(--ds-motion-spring-effects-normal-duration) * var(--ds-motion-tempo)
      )
      var(--ds-motion-spring-effects-normal);
}
.panel[data-open] {
  translate: 0 0;
  opacity: 1;
}
```

`--ds-motion-duration-*` and `--ds-motion-easing-*` work as before.

## Fonts

All fonts are free Google Fonts. The theme token names the family with a system fallback; the consumer loads the font. Plain `<link>` for all of them (what Storybook does, in `apps/docs/.storybook/preview-head.html`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;500;600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap"
/>
```

Weights 400 to 700 are the ones the tokens use. If your site sends a Content-Security-Policy, allow `https://fonts.googleapis.com` in `style-src` and `https://fonts.gstatic.com` in `font-src` (this repo's site does not need to: it self-hosts every font with `next/font`, so its CSP names no font host).

Other themes, same pattern (swap the `family=` parts):

- Corporate: `family=IBM+Plex+Sans:wght@400;500;600;700`
- Quirky: `family=Bricolage+Grotesque:wght@400;500;600;700`
- Aurora: `family=Sora:wght@400;500;600;700&family=Manrope:wght@400;500;600;700`

### With `next/font` (Next.js)

`next/font` self-hosts the files, so no CSP change is needed and there is no request to Google at run time. Give each font a CSS variable and map it onto the theme's family vars in your global CSS. Nature:

```tsx
// app/layout.tsx
import { Fraunces, Nunito_Sans } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
});
const nunito = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

```css
/* globals.css, after the theme import */
:root {
  --ds-font-family-heading: var(--font-fraunces), Georgia, serif;
  --ds-font-family-body: var(--font-nunito), system-ui, sans-serif;
}
```

Corporate uses `IBM_Plex_Sans` for both vars (`variable: "--font-plex"`); Quirky uses `Bricolage_Grotesque` (`--font-bricolage`). Aurora uses `Sora` for headings (`--font-sora`) and `Manrope` for body text (`--font-manrope`). Every theme's families are mapped onto the same two `--ds-font-family-*` vars. If you switch themes at run time with a JSON map, the map sets those vars too, and an inline value beats your `:root` mapping. The map names the family ("Fraunces, Georgia, serif"), which `next/font` does not use (it generates its own family name), so map it yourself when applying the vars: replace the leading family with `var(--font-fraunces)` and keep the fallback stack.

**How this repo's site does it (S32):** `apps/site/src/app/layout.tsx` declares all five fonts with `next/font` (Inter preloads, the others set `preload: false`, so a page downloads a theme's font file only once text uses it). `apps/site/src/lib/theme.ts` `import()`s the chosen `themes/<name>.json` (one chunk per theme), swaps the two font-family vars as above and caches it in `localStorage` (`ds-theme`). Since S50 (D-155) nothing is applied to `<html>`: the site's chrome is always Base, and `ExamplesScope` (a `ThemeScope`) wraps every example and takes the chosen look from the store. A small inline script in `<head>` turns the cached map into one `[data-examples-scope]{…}` style rule (only `--ds-*` keys, values with no `;{}<>`, double quote or backslash), so a reload does not flash Base in the examples.

| Theme     | Heading             | Body                |
| --------- | ------------------- | ------------------- |
| Base      | Inter               | Inter               |
| Corporate | IBM Plex Sans       | IBM Plex Sans       |
| Nature    | Fraunces (serif)    | Nunito Sans         |
| Quirky    | Bricolage Grotesque | Bricolage Grotesque |
| Aurora    | Sora                | Manrope             |

The site does not offer Aurora yet: it is pinned to a published `ui` without it.

## Directions and rationale

Palettes are built in OKLCH (fixed lightness per step, chroma and hue per theme, chroma reduced until the colour fits sRGB) and converted to hex. The key set is Base's: `brand` 50–900, `accent` 50–900, `neutral` 0–950, `red` 50/600/700, plus `white` and `scrim`.

|                     | Corporate                                                                           | Nature                                                                     | Quirky                                               |
| ------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------- |
| Brand (hue)         | navy-blue (255), primary `#1762b6`                                                  | forest and moss (150), primary `#2f7442`                                   | violet (295), primary `#703dc6`                      |
| Neutrals            | cool blue-grey (255)                                                                | warm earth (90); canvas is ivory `#fffefa`                                 | violet-tinted (300)                                  |
| Accent (hue)        | teal (195)                                                                          | terracotta and ochre (55)                                                  | coral (38)                                           |
| Danger              | red (27)                                                                            | brick (30)                                                                 | crimson (25)                                         |
| Radius sm / md / lg | 2 / 4 / 6px                                                                         | 6 / 12 / 20px                                                              | 12 / 20 / 28px                                       |
| Border widths       | 1 / 2px                                                                             | 1 / 2px                                                                    | 2 / 3px                                              |
| Focus ring          | 2px, offset 2px                                                                     | 2px, offset 2px                                                            | 3px, offset 2px                                      |
| Shadows             | crisp: 1px/2px and 4px/10px, low alpha                                              | diffuse: 2px/8px and 12px/40px, warm tint                                  | hard offset, no blur: 2px 2px and 6px 6px, solid ink |
| Density             | compact: space steps from 3 up about 12% tighter, controls 28 / 36px, sidebar 15rem | relaxed: steps from 3 up 12–25% roomier, controls 36 / 44px, sidebar 17rem | Base spacing, controls 36 / 44px                     |
| Type scale          | 12–40px, line height 1.45                                                           | 12–52px, base 17px, line height 1.6                                        | 12–56px, tight 1.1 headings, letter spacing -0.03em  |
| Motion              | 80 / 150ms, standard curves                                                         | 200 / 350ms, slow in and out                                               | 150 / 300ms, overshooting curves (bounce)            |

### Aurora, the flagship (S73, D-190)

It must feel like a lit night sky and never look like a gaming rig. One brand ramp drifts in hue from mint (light steps) to indigo (dark steps), so the main action is blue-indigo by day (`brand.600`, `#3655cd`) and mint at night (`brand.300`). No neon on black, no angular corners, no colour cycling.

- **Colour:** ink-blue neutrals (hue 265 to 274), deep navy in dark mode; violet accent (310).
- **Type:** Sora and Manrope; 12–52px, hero 52–96px, letter spacing -0.025em.
- **Shape:** radius 8 / 12 / 20px, controls 12px, cards 20px, overlays 28px, feature blocks 36px. Borders 1 / 2px.
- **Shadows:** wide and indigo, a shadow by day and a faint halo at night.
- **Motion:** spatial springs overshoot slightly (600 / 260 / 150, damping about 0.75), tempo 1.15, 150 / 300ms.

Pointer targets never go below `size.target.min` (24px, WCAG 2.5.8): Corporate's smallest control is 28px.

### The accent role (0.8.0, D-084)

Every theme has a `color.accent` scale (Base steel-blue, hue 250, restrained beside the grey brand). Two semantic roles read it: `text.accent` (accent.700, 4.5:1) and `accent.border` (accent.600, 3:1), re-mapped in every surface tone through `on-raised`, `on-inverse` and `on-brand`. Components use it as a second voice for selection and highlight: the `Tabs` active label and bar, and `Card variant="accent"`. It never replaces the brand on an action. Utilities: `text-ds-accent`, `bg-ds-accent-border`, `border-ds-accent-border`. The site playground's accent knob (it generates `--ds-color-accent-50..900`) drives this role in `/playground` (the site is on 0.8.0).

## Contrast

`pnpm tokens:check` runs the full matrix (every tone × role, from `tokens/contrast-pairs.json`) for each theme in light and dark: **357 pairs per theme and mode, plus the scrim and chart-colour checks, all pass.** A field on a tone passes by its fill or by its outline (D-185). The ratios below are light mode. Accent: `text.accent` on canvas 8.49 / 8.16 / 8.71 / 9.05 / 7.46 and `accent.border` on canvas 6.00 / 5.75 / 6.19 / 6.47 / 5.58 (Base / Corporate / Nature / Quirky / Aurora). Headline ratios (text 4.5:1, UI 3:1):

| Pair                                              | Base  | Corporate | Nature | Quirky | Aurora |
| ------------------------------------------------- | ----- | --------- | ------ | ------ | ------ |
| text.primary on canvas                            | 16.88 | 16.90     | 16.72  | 16.97  | 17.05  |
| text.muted on subtle                              | 6.07  | 5.50      | 5.52   | 5.51   | 5.87   |
| text.link on canvas                               | 9.59  | 8.58      | 8.04   | 9.27   | 8.28   |
| text.on-brand on surface.brand (= primary action) | 7.00  | 6.07      | 5.63   | 6.62   | 6.29   |
| focus.ring on canvas (3:1)                        | 7.00  | 6.07      | 5.63   | 6.62   | 6.29   |
| border.control on subtle (3:1)                    | 4.14  | 3.92      | 3.94   | 3.93   | 3.69   |
| feedback.danger.fg on canvas                      | 7.42  | 8.83      | 8.67   | 8.84   | 7.47   |

Storybook runs axe on the **Theme specimen** story once per theme (`Foundations/Theme specimen`: Base, Corporate, Nature, Quirky, Aurora), so the story test run covers all five. To run every story under one theme: `VITE_DS_THEME=nature pnpm --filter docs exec vitest run` (unset means Base). S30 ran all 111 story tests under Corporate and Nature, 0 axe violations; S31 does Quirky.
