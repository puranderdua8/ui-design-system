# S74: ui 1.1.0 release prep — 2026-12-22

Branch `s74-ui-1.1.0-prep`, with `main` at `14392d6` (S73b) merged in. Every run below is from commit `6473b4d` on this branch.

## Definition of Done

| Line                                                                                      | Result                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `pnpm check`                                                                              | exit 0 (display held awake)                                  |
| `pnpm check:rsc`                                                                          | PASS                                                         |
| `scripts/clean-install.sh` against the 1.1.0 tarball                                      | PASS, axe 0 violations                                       |
| Site e2e, Chromium, Firefox, WebKit (site on published 1.0.1)                             | 620 passed, 7 skipped                                        |
| `pnpm audit --prod --audit-level high`                                                    | exit 0 (1 moderate)                                          |
| CHANGELOG, migration note, READMEs, `versioning.md`                                       | done                                                         |
| No open audit finding                                                                     | M24-01 to M24-05 fixed in S73b (#125)                        |
| Fresh-context milestone review                                                            | done (#124): no critical, 1 serious (fixed), 4 minor (fixed) |
| Consumer apps, `check-core`, server rendering, `elements check`, size budgets, eval score | not applicable before S76 to S87                             |

## Public names against published 1.0.1

Compared `apps/site/node_modules/@puranderdua/ui/dist` with the built package.

| Surface                             | 1.0.1 → 1.1.0 | Missing              |
| ----------------------------------- | ------------- | -------------------- |
| `--ds-*` variables                  | 283 → 400     | 0                    |
| `ds-*` classes                      | 40 → 46       | 0                    |
| Other CSS variables                 | 115 → 291     | 0                    |
| `data-slot` values                  | 74 → 74       | 0                    |
| `vars` in the four theme JSON files |               | 0 missing, 0 changed |

## The site built against the tarball

Two builds of the site, one on 1.0.1 and one on the packed 1.1.0, served side by side. 10 routes, plus the five showcase category pages in three more looks, at 375 and 1280 px, light, reduced motion. Every element's box and 30 computed properties, and the full-page screenshot.

- **Chromium and WebKit:** no style or box difference, font families included. The only screenshot difference is Studio's count of checked combinations, "214" on 1.0.1 and "320" on 1.1.0.
- **Firefox:** the same, plus the width of the header's look switcher on three routes. Which routes changed in each of three runs, so it is judged to be load timing, not proven.

The first run, before the fixes, found two differences. Both are fixed (D-193): the imported theme beat the app's `:root` overrides inside `ThemeScope`, and the Builder reported "43 things to fix".

## Left for the site session that pins 1.1.0

44 of 333 site unit tests fail against 1.1.0 (typecheck was clean in the first run). They compare the Builder's export and engine, written for 1.0.x, with the pinned package and the repo's token folders. They do not fail on the pinned 1.0.1. `evaluateContrast` also needs `scopedRoles`, `on` and `or`.
