# @puranderdua/tokens

Design tokens as CSS variables (`--ds-*`) and JSON. No framework and no script.

```css
@import "@puranderdua/tokens/layers.css";
@import "@puranderdua/tokens/defaults.css";
@import "@puranderdua/tokens/themes/base.css";
```

- `themes/<name>.css`: one theme, with the light and dark switch (`data-ds-theme`, `data-ds-mode`). Themes: `base`, `corporate`, `nature`, `quirky`, `aurora`.
- `themes/<name>.json`: the same theme as resolved values (`vars`, `refs`, `dark`).
- `layers.css`: the shared stacking scale (`--ds-layer-*`).
- `defaults.css`: fallbacks for tokens a theme does not define.
- `contrast-pairs.json`: the WCAG pairs every theme is checked against.

React apps do not need this package directly: `@puranderdua/ui` ships the same files.
