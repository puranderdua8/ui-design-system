# Release 3 trial — 2026-12-16

Throwaway checks made while planning Release 3, outside this repo. They show the approach works; they are not the S75 trial. Nothing here is shipped code: S75 to S81 rebuild it properly, with tests.

## What was run

| Part           | Version                                                        |
| -------------- | -------------------------------------------------------------- |
| Next.js, React | 16.4.5 (App Router, Turbopack, production build), 19.3.1       |
| Lit            | 3.3.3, `@lit/react` 1.0.8                                      |
| Lit server     | `@lit-labs/ssr` 4.1.0, `ssr-client` 1.1.8, `ssr-react` 0.3.4   |
| Vite           | 8.4.4                                                          |
| Polyfill       | `es-module-shims` 2.8.4                                        |
| Chrome         | 158.0.8127.107                                                 |
| WebKit         | WebKitGTK 2.52.6 (Safari's engine on Linux, not Safari itself) |

**Not run:** Firefox, Safari, a phone, a screen reader, Nuxt, Vue, Angular, a strict content security policy.

## Server rendering

One shadow element with a slot, a counter button, a reflected number, a string property, an array property and a custom event.

| Attempt                                                                 | Result                                                                                                                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| A Server Component writes `<template shadowrootmode>` itself            | **Fails:** React error 418 (hydration mismatch) and a leftover `<template>` in the page                                                       |
| A client component with a bare `<ds-panel onds-change>` and `ssr-react` | Renders, but the event handler is never attached during hydration                                                                             |
| `@lit/react` + `wrapCreateElement`, server flag not set                 | **Fails silently:** string and array properties missing from the server's HTML and still missing after load                                   |
| The same, with `globalThis.litSsrReactEnabled = true` on the server     | **Passes** in both browsers: Server Component page, Suspense streaming, object properties, events, page-to-page navigation, no console errors |

With JavaScript off, the content was visible on the two static pages. The streamed page needs JavaScript to reveal its late part; that is how React streaming works.

A **light-DOM** Lit element (`createRenderRoot` returning `this`) was written into a shadow root by the server renderer. That is why enhancers do not use Lit rendering (spec 2.2).

The wrapper that passed:

```tsx
"use client";
// Must come before anything that imports lit.
import "@lit-labs/ssr-client/lit-element-hydrate-support.js";
import * as React from "react";
import { createComponent } from "@lit/react";
import { wrapCreateElement } from "@lit-labs/ssr-react";
import { DsPanel } from "ds-elements";

// Makes @lit/react hand the props to Lit's server renderer.
if (typeof window === "undefined") globalThis.litSsrReactEnabled = true;

const react = {
  ...React,
  createElement: wrapCreateElement(React.createElement),
};

export const Panel = createComponent({
  react,
  tagName: "ds-panel",
  elementClass: DsPanel,
  events: { onChange: "ds-change" },
});
```

`next.config` needed `serverExternalPackages: ["lit", "@lit-labs/ssr", "ds-elements"]`. S75 checks whether apps can avoid that line.

## CSS module imports

| Way of loading the stylesheet                         | Chrome                | WebKitGTK 2.52    |
| ----------------------------------------------------- | --------------------- | ----------------- |
| Plain `import … with { type: "css" }`                 | works                 | **fails**         |
| `es-module-shims`, always loaded                      | not run               | works             |
| `es-module-shims`, loaded only where the import fails | works, not downloaded | works, downloaded |
| `loadSheet` helper                                    | not run               | works             |
| Inlined by the build                                  | works                 | works             |

With the conditional snippet the component module ran exactly once in each browser. The polyfill file is 82,102 bytes, 23,035 gzipped.

**Conditional polyfill**, for the script-tag route:

```html
<script type="module">
  import("data:text/css,", { with: { type: "css" } }).catch(() => {
    const s = document.createElement("script");
    s.src = "/vendor/es-module-shims.js";
    document.head.append(s);
  });
</script>
<script type="module" src="/vendor/ds-elements.js"></script>
```

With a strict content security policy, test the import with a small `.css` file of your own instead of the `data:` address.

**Helper**, for a stylesheet loaded on demand:

```js
export const loadSheet = async (url) => {
  try {
    return (await import(url, { with: { type: "css" } })).default;
  } catch {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(await (await fetch(url)).text());
    return sheet;
  }
};
```

**Build step**, for the npm package. The output worked in Node with no hook, and the server-rendered HTML contained the styles:

```js
const cssImportInline = {
  name: "css-import-inline",
  enforce: "pre",
  resolveId(source, importer) {
    if (source.endsWith(".css") && importer)
      return `\0css:${path.resolve(path.dirname(importer), source)}.js`;
  },
  async load(id) {
    if (!id.startsWith("\0css:")) return;
    const text = await readFile(id.slice(5, -3), "utf8");
    return `import { unsafeCSS } from "lit"; export default unsafeCSS(${JSON.stringify(text)});`;
  },
};
```

**Node from source:** `node --import @lit-labs/ssr-dom-shim/register-css-hook.js file.mjs` works; without the hook Node reports `Unknown file extension ".css"`.

## Size

A minimal Lit element, Lit included: 6,444 bytes gzipped.

## Dark mode

`dark-role-map.json` in this folder is the role map from an earlier private trial. Together with the new primitives and roles below, all 241 contrast checks passed in every theme and mode.

- New primitives it needs, as defaults (spec 3.1): green, amber and blue scales (50 to 950), the red steps no theme has today (100, 200, 300, 950), and light and dark chart colours.
- New roles it needs: `input.fg`, `accent.bg`, `accent.fg`, `surface.muted`, `feedback.success|warning|info`, `action.tonal`, `action.danger`, `viz.*`.
- It failed first on fields inside coloured bands. `input.fg` and a border that follows the tone fixed it.

Treat it as a starting point. S68 and S70 run the matrix again.

## The field bug in 1.0.0

Rendered from the published `@puranderdua/ui@1.0.0` with the Base theme in Chrome 158, an `Input` inside a `Section`:

| `tone`    | Text colour          | Field background     |
| --------- | -------------------- | -------------------- |
| `canvas`  | `rgb(26, 29, 35)`    | `rgb(255, 255, 255)` |
| `inverse` | `rgb(255, 255, 255)` | `rgb(255, 255, 255)` |
| `brand`   | `rgb(255, 255, 255)` | `rgb(255, 255, 255)` |

Recorded as B06 in the [Builder review register](../../audits/2026-11-18-builder-review.md).
