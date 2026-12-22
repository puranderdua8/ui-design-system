# tokens — token and theme rules

One source of truth in four tiers: **primitives** (DTCG JSON; shared, non-themeable values in `primitives/`, themeable values per theme in `themes/<theme>/`), **semantics** (the role contract in `semantic/`), **styles** (`packages/ui/src/styles/theme.css`) and **components**. `resolver.json` lists themes and modes; `contrast-pairs.json` lists the WCAG pairs checked per theme. More in [`docs/themes.md`](../docs/themes.md).

- Semantic tokens alias primitives only. Components use semantic tokens only.
- **Themes live only in tokens (D-048).** Every themeable token exists in every theme, unless it has a default (`validate-tokens` enforces it). Breakpoints are shared, never themed. Apps never hand-write theme values; they apply a generated theme JSON map.
- A new themeable token needs a default (D-095), so older and custom themes keep working: add it to `defaults/`, not `semantic/` or the theme folders (raw value = primitive, alias = role; D-183).
- Any new colour role joins the contrast matrix for every tone.
- Themes: Base (default, grey and Inter), Corporate, Nature, Quirky (D-046, D-047) and Aurora (D-190). A consumer imports `foundations.css` plus **one** `themes/<name>.css`; live switching applies a `themes/<name>.json` var map as inline CSS vars.
- After a change: `pnpm tokens:build`, then `pnpm tokens:check`.
