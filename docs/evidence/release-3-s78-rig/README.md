# Test rig (S78) — 2026-12-23

`pnpm check:consumers` packs tokens, elements and ui, installs the tarballs into
`consumers/html` and `consumers/next`, builds them and runs Playwright in
Chromium, Firefox and WebKit on macOS (Node 26.11.0, Playwright 1.65.0).

## Result

48 tests passed. Wall time on the maintainer's machine, from a clean install:
49 s and 51 s in two runs (npm and Playwright caches warm).

CI time (the first run of [PR 133](https://github.com/puranderdua8/ui-design-system/pull/133),
`ubuntu-24.04`): the `consumers` job took 3 min 23 s, of which
`pnpm check:consumers` took 74 s (48 passed). It runs beside `check`, which took
8 min 35 s.

A third app, copied from `html/` with its own URL in `consumer.json`, ran
`rig.spec.ts` with no other change (60 tests passed), then was removed.

## Planted faults

Each was planted alone, seen to fail, and removed.

| Fault                                             | Caught by                                                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `litSsrReactEnabled` not set to true              | `ssr.spec.ts`, "the server's HTML is complete", 3 browsers: the array property's buttons are missing                                                               |
| `onds-open` on a bare `ds-tooltip`                | `ssr.spec.ts`, "a tooltip event reaches React after hydration", 3 browsers; `dev.spec.ts` on `/` also failed in Firefox and WebKit                                 |
| `<template shadowrootmode>` in a Server Component | `next build`'s type check first. Spread past the types: `ssr.spec.ts` (React error 418) and `dev.spec.ts` on `/probe` (hydration failed), 3 browsers for each file |

## What the rig does not cover

- Safari itself, a screen reader, a phone.
- The other spec 4.4 lines for `ds-button` and `ds-tooltip`: right to left, forced
  colours, print, every theme and tone.
- The React wrappers that `ui` will ship: the Next app has a stand-in until S81.
- The HTML app's text field is a bare `<input>` (`ds-input` is S80), so the two
  pages look different there.

## Screenshots

`html-*` and `next-*` at 375 and 1280 px, light and dark, with the hint open
(Chromium).
