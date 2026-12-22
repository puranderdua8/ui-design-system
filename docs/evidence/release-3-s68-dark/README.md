# S68 dark role map — 2026-12-22

## Done when

| Check                                    | Result                                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Contrast, 4 themes × 2 modes             | 232 pairs each, all eight pass (`pnpm tokens:check`)                                                      |
| Light CSS unchanged apart from the block | `git diff --numstat` of the generated themes against `main`: 0 lines removed                              |
| A failing pair in dark only is caught    | `test-second-theme.mjs`: dark `text.muted` = `neutral.800` fails `[base dark]` and no `[base light]` pair |

The same script also plants a dark field with no visible fill or outline on a band, the same for a toggle outline, a mode that changes an unknown role, and checks that every `var()` in a theme file is declared there.

## Screenshots

`light-*.png` and `dark-*.png`, at 375 and 1280 px: the package's `playground/` page (Base theme), Chromium, with bands of fields added by the screenshot script. Only Base was looked at.

The first dark screenshot showed a danger message with no red. The dark block pointed at `red.300` and `950` without declaring them, and `contrast.mjs`, which reads resolved JSON values, had passed. Fixed, with the `var()` check above.
