# tokens — token and theme rules

One source of truth in four tiers: **primitives** (DTCG JSON; shared, non-themeable values in `primitives/`, themeable values per theme in `themes/<theme>/`), **semantics** (the role contract in `semantic/`), **styles** (`packages/ui/src/styles/theme.css`) and **components**. `resolver.json` lists themes and modes; `contrast-pairs.json` lists the WCAG pairs checked per theme. More in [`docs/themes.md`](../docs/themes.md).

- Semantic tokens alias primitives only. Components use semantic tokens only.
- **Themes live only in tokens (D-048).** Every themeable token exists in every theme (`validate-tokens` enforces it). Breakpoints are shared, never themed. Apps never hand-write theme values; they apply a generated theme JSON map.
- A new themeable token needs a default alias (D-095), so custom themes keep working.
- Any new colour role joins the contrast matrix for every tone.
- Themes: Base (default, grey and Inter), Corporate, Nature and Quirky (D-046, D-047). A consumer imports `foundations.css` plus **one** `themes/<name>.css`; live switching applies a `themes/<name>.json` var map as inline CSS vars.
- After a change: `pnpm tokens:build`, then `pnpm tokens:check`.
