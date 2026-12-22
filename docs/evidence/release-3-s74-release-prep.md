# S74: ui 1.1.0 release prep — 2026-12-22

Branch `s74-ui-1.1.0-prep` from `main` at `17e6d69`. The runs below do **not** include the M24 review fixes (S73b, #125). Run them again after #125 is merged into this branch.

## Definition of Done

| Line                                                                                      | Result                                                              |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `pnpm check`                                                                              | exit 0 (display held awake)                                         |
| `pnpm check:rsc`                                                                          | PASS                                                                |
| `scripts/clean-install.sh` against the 1.1.0 tarball                                      | PASS, axe 0 violations                                              |
| Site e2e, Chromium, Firefox, WebKit (site on published 1.0.1)                             | 620 passed, 7 skipped                                               |
| `pnpm audit --prod --audit-level high`                                                    | exit 0 (1 moderate)                                                 |
| CHANGELOG, migration note, READMEs, `versioning.md`                                       | done                                                                |
| No open audit finding                                                                     | **not green**: M24-01 to M24-05 are open on `main`; #125 fixes them |
| Fresh-context milestone review                                                            | done (#124): no critical, 1 serious, 4 minor                        |
| Consumer apps, `check-core`, server rendering, `elements check`, size budgets, eval score | not applicable before S76 to S87                                    |

## Public names against published 1.0.1

Compared `apps/site/node_modules/@puranderdua/ui/dist` with the built package.

| Surface                             | 1.0.1 → 1.1.0 | Missing                                                                  |
| ----------------------------------- | ------------- | ------------------------------------------------------------------------ |
| `--ds-*` variables                  | 283 → 400     | 0                                                                        |
| `ds-*` classes                      | 40 → 46       | 0 (after `.ds-field-roles` and `.ds-field-primary` were restored, D-192) |
| Other CSS variables                 | 115 → 299     | 0                                                                        |
| `data-slot` values                  | 74 → 74       | 0                                                                        |
| `vars` in the four theme JSON files |               | 0 missing, 0 changed                                                     |

## The site built against the tarball

Two builds of the site at `17e6d69`, one on 1.0.1 and one on the packed 1.1.0, served side by side. 10 routes, plus the five showcase category pages in three more looks, at 375 and 1280 px, light, reduced motion. Every element's box and 30 computed properties, and the full-page screenshot.

**Something did move.** "Nothing moved" is not shown.

1. **The app's `:root` overrides are lost inside `ThemeScope theme="base"` without `vars`.** `themes/base.css` now matches `[data-ds-theme="base"]` (1.0.1 had no such selector), so the scope declares the theme again. In the site, the example scopes lose the `next/font` mapping of `docs/themes.md`: `Inter, "Inter Fallback", system-ui` becomes `Inter, system-ui`. The screenshots are the same because the font still loads under the name `Inter`. A `:root` override of a colour would be lost in the same way (inferred from the selector, not tried). Not in the M24 review. **Open.**
2. **The Builder calls its starting design unreadable.** `/build` and `/build/studio` say "43 things to fix" where 1.0.1 says "Readable". The site reads `contrast-pairs.json` from the package and does not know its new `on` and `or` fields. 55 site unit tests fail against 1.1.0; typecheck passes. The session that pins the site must update `apps/site/src/playground/`. Partly in the parking lot since S68. **Open.**
3. With font family names ignored, Chromium and WebKit differ only on the two Builder pages. Firefox also differed in the width of the header's look switcher on some routes; which routes and in which direction changed between two runs, so it is judged to be timing, not proven.
