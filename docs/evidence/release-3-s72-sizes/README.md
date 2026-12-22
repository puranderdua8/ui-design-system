# S72: sizes, corners, density, contrast

Screenshots of the `showcase` fixture case (Base theme only): `light-*`, `dark-*` at 375 and 1280 px, and `more-contrast-1280.png` under an emulated `prefers-contrast: more`.

**Nothing at the defaults moved.** Position, size, padding, gap, radius, border, colour and type of every element in eight fixture cases (`environments`, `styles`, `states`, `field-tones`, `tabs`, `card-tones`, `flex-items`, `banner-tones`) were dumped on `main` (b8b2db6) and again after the change, in Chromium, Firefox and WebKit. The two dumps were identical. The dump was made with a throwaway script that is not in the repo.

**Targets.** `e2e/sizes.spec.ts` measures every size of Button, Input and SelectTrigger, a tab and a toggle item, in 4 themes × 3 densities. With the floor removed from `xs` as a planted fault, it failed at 21px (`base-button-xs compact`).

**Not verified:** `prefers-contrast` with a real OS setting. Playwright's Firefox applied the emulated preference only to a page loaded afterwards.
