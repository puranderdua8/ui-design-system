# packages/ui — component rules

`@puranderdua/ui` ships every component plus `foundations.css` (Tailwind bridge and recipes) and one CSS and one JSON file per theme (D-055). Components are in `src/components/`, `cn()` in `src/lib/utils.ts`, the hand-written bridge and recipes in `src/styles/theme.css`. The theme files come from `@puranderdua/tokens` (`packages/tokens/src/generated/`, never edited by hand) and the build copies them. These rules hold for the React components until they are ported (D-166); Release 3 working rules are in `docs/PLAN.md`.

- **Themes live only in tokens (D-048).** Components never branch on the theme.
- **React 19 only.** `ref` is a plain prop; no `forwardRef`. Peer dep is `^19`.
- **Refs (D-034):** type a ref from the same tag passed to `as` (`createRef<HTMLSpanElement>()` with `as="span"`; `HTMLHeadingElement` for `Heading`), and prefer callback refs over object refs. TypeScript cannot catch a mismatched p/span/div object ref, so you must get it right by hand, in code, tests, stories and docs.
- Import `cn` as `@/lib/utils` (tsconfig path).
- **Guardrails (D-070):**
  - `"use client"` files export components only. Variants, class strings and other values go in a plain `<name>.styles.ts` (`check-client-exports`).
  - Surface tones re-map role vars in scope (`.ds-tone-*`); any new colour role joins the contrast matrix for every tone.
  - Portal components render through `<ScopedPortal container={container}>`: it portals to `document.body` (an explicit `container` wins) and re-applies the nearest `ThemeScope`'s theme, vars and direction plus the raised tone (D-091, D-098). Never portal into a scope element. Stacking uses the shared layer tokens (`tokens/primitives/layers.json`, `.ds-layer-*` recipes), never raw `z-*` (D-075).
  - Layout follows the container, not the viewport. DOM order = visual order: no `*-reverse` or `order-*` to reorder content (D-064).
  - Interactive targets are at least 24px (`.ds-hit-area`). Every user-visible string in a component is a prop with an English default.
  - Single controls use `Field`; groups of controls use `Fieldset`.
- **Adopted components (D-049):** interactive components are adapted from shadcn new-york-v4 source, with a provenance doc in `docs/provenance/`. Radix comes only from the individual `@radix-ui/react-*` packages, never the `radix-ui` umbrella (D-093); icons come only from `lucide-react`. Client components start with `"use client"`, and the package build must keep it. Portal components accept a `container` prop (it wins over `ThemeScope`).
- Text/Heading: the `as` prop (HTML element) is independent of `variant` (visual role).
- Button: `type="button"` by default; variants `primary | secondary`; sizes `xs | sm | md | lg | xl`; visible focus ring from the `focus.ring` token.

To add or change a component, follow [`CONTRIBUTING.md`](../../CONTRIBUTING.md#adding-or-changing-a-component).
