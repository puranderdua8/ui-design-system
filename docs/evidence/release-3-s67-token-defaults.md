# S67: token defaults — 2026-12-22

## 1.0.0 theme files with the new `foundations.css`

**Method** (a one-off script, not in the repo): the four `themes/<name>.css` files from tag `v1.0.0` were compiled with Tailwind together with a `foundations.css`, and rendered in Chromium, Firefox and WebKit. Compared: every `--ds-*` variable and 24 other computed properties on 116 elements (`:root`, every `.ds-*` recipe, every tone inside every tone).

| Compared with the new `foundations.css`                    | Result in 4 themes × 3 browsers |
| ---------------------------------------------------------- | ------------------------------- |
| `foundations.css` of `main` (f960a2a)                      | no difference                   |
| `foundations.css` of 1.0.0                                 | colour differences, see below   |
| `main`'s plus planted defaults                             | only the three new variables    |
| The planted values without the layer (check on the method) | the two clashing values change  |

The differences from 1.0.0 are in colour values only. The only commits that changed `theme.css` between `v1.0.0` and `main` are S61 (field text on dark tones, released in 1.0.1) and S65 (light surfaces inside dark tones, not yet released).

The planted defaults were `color.neutral.900` and `size.menu.min` (both set by every 1.0.0 theme, which kept its own value) and three new tokens, among them a role aliasing `color.brand.600`, which took each theme's brand colour.

The set in the repo is empty, so this release's `foundations.css` has no defaults layer yet.

## Planted faults

In `scripts/test-second-theme.mjs`, run by `pnpm tokens:check`: a theme without a Base key fails; a theme with a key that neither Base nor the defaults have fails; an override of another type fails; a theme that omits or overrides a default passes.

## `pnpm check`

Exit 0 on the session branch, `test:layout` included.
