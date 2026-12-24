# S81: React wrappers, 2026-12-24

## Sizes (gzip)

Bundled and minified with esbuild from the built packages; React left out of the two `ui` wrapper rows.

| What                                | Bytes  |
| ----------------------------------- | ------ |
| `ds-button` script                  | 819    |
| `ds-tooltip` script, with Lit       | 7,271  |
| All elements script                 | 8,337  |
| `ui` `Badge` in a client            | 581    |
| `ui` `Tooltip` in a client          | 10,228 |
| `elements` `styles.css`             | 2,708  |
| `ui` `foundations.css`, with styles | 10,922 |

There is no template page yet, so none is recorded. These are the first figures; there is nothing to compare them with.

## Runs

- `pnpm check`, `pnpm check:rsc` and `scripts/clean-install.sh`: passed.
- `pnpm check:consumers`: 92 of 92, five cold runs in a row, after the change to `dev.spec.ts` below.
- Before it, `/ hydrates` in Firefox dev failed in both full runs tried. A probe showed the page hydrated, no request open and no error, while Playwright never reported "networkidle". The test now counts open requests itself. `main` passed 40 of 40 (four times) on that project alone.
- `pnpm audit --prod --audit-level high`: **fails**. GHSA-wp8c-jm64-5g84, `parse5` below 8.1.1, through `ui` → `@lit-labs/ssr-react` → `@lit-labs/ssr` 4.1.0 (the latest), which asks for `^7.1.1`. In `lib/render-value.js`, `parse` and `parseFragment` are called on the template's static strings. Not ignored or overridden; the maintainer decides.

## After `Tooltip` was held back (D-202)

`pnpm audit --prod`, `pnpm check`, `pnpm check:consumers` (92 of 92), `pnpm check:rsc` and `scripts/clean-install.sh` passed. The runs above, and the `ui Tooltip` size, describe the earlier build that shipped it.

## Screenshots

The Next.js consumer app: `next-375-*.png` and `next-1280-*.png`. Taken while `Badge` and `Tooltip` both came from the packed `ui`.
