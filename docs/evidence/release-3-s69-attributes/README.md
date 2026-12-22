# S69: theme, mode and direction as attributes

Screenshots taken 2026-12-22 in Chromium from `packages/ui/e2e/fixture/plain.html` (plain HTML,
theme CSS only) at 375 and 1280 px, with `data-ds-mode` set to light and to dark on `<html>`.
`storybook-mode-1280.png` shows the Storybook **Mode** switch on Dark.

The computed colours are asserted in `packages/ui/e2e/modes.spec.ts`, not read off these images.
