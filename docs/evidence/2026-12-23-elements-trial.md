# Elements trial (S75) — 2026-12-23

The trial behind gate **G1**: Button and a text field as enhancers, Dialog as a shadow element, used from plain HTML, Next.js, Vue and Angular. Throwaway code, kept in `s75-trial/` next to the repo and not committed.

## Recommendation: go, once the screen-reader check passes

| #   | Question                                                             | Answer                                     |
| --- | -------------------------------------------------------------------- | ------------------------------------------ |
| 1   | Forms submit with Enter and the button, and reset                    | **Yes**                                    |
| 2   | VoiceOver and NVDA read label, help and error                        | **Not answered:** no screen reader was run |
| 3   | Complete in server HTML and streaming, no hydration error, no jump   | **Yes**, under two rules below             |
| 4   | Theme, dark mode, density and tone reach inside the shadow root      | **Yes**                                    |
| 5   | Typed React props and events; Vue and Angular without element change | **Yes** (client side only for Vue/Angular) |
| 6   | Lit plus Dialog under 10 KB compressed                               | **Yes:** 6.6 KB                            |

No answer is a "no". Question 2 is one of the two worth stopping for, so G1 stays open until the maintainer has run it.

## What was run

Next.js 16.4.5 (App Router, production and dev), React 19.3.1, Lit 3.3.3, `@lit/react` 1.0.8, `@lit-labs/ssr` 4.1.0, `ssr-client` 1.1.8, `ssr-react` 0.3.4, Vue 3.5.48, Angular 22.3.4 (JIT), Playwright 1.65.0 (Chromium, Firefox, WebKit) on macOS, Node 26.11.0. Tokens: `foundations.css` with the Base and Aurora themes from `packages/ui` 1.1.0. The elements were packed with `npm pack` and installed from the tarball, with the CSS inlined by the build.

- Each browser ran the 16 tests of the main file green. WebKit first timed out on every interaction and passed only with `caffeinate -d -u -i` (the display-off problem already in the handoff).
- A second file records what the dev, prod and strict-CSP servers log.

## The six questions

### 1. Forms: yes

On the Next.js page and the plain HTML page, in three browsers, with JavaScript on and off: Enter and the Save button submit with the expected values, Reset restores the value, an empty `required` field blocks submit. A form slotted into the dialog submits by Enter and by button. A `loading` button does not submit (JavaScript on only: **before the script runs, a server-rendered loading submit button does submit**).

### 2. Screen readers: not answered

No VoiceOver or NVDA run. What was checked instead, which does not replace it:

- In three browsers, the computed accessible name and description of each field match the label, help text and error; the field with an error has `aria-invalid="true"`; the dialog has its name; Escape closes it and focus returns to the opener.
- Chromium's accessibility tree puts the slotted field inside the named dialog:

```text
dialog "Edit profile"
  heading "Edit profile"
  button "Close"
  form ""
    textbox "Nickname" desc="Shown to your team."
    button "Send"
```

**To do (maintainer):** in `s75-trial/` run `node servers.mjs`, open `http://localhost:4761` (Next.js) or `http://localhost:4760` (plain HTML), and follow the [screen-reader check](../release-3-runbook.md#screen-reader-check-ten-minutes) on "Full name", "Email" and "Edit profile". Record what was heard. NVDA needs Windows.

### 3. Server rendering: yes, under two rules

- The HTML of `/` holds all five dialogs as declarative shadow DOM with their headings. With JavaScript off, every field has its label and help text.
- `/`, `/stream` and page-to-page navigation logged no console error, hydration error or CSP violation in production. In dev the only message from the app pages was Lit's dev-mode notice (Firefox also reports that it reordered microtasks).
- On `/`, element boxes are identical with and without JavaScript in three browsers, and Chromium's layout-shift total is 0. Layout jump was not measured on `/stream`. With JavaScript off the streamed part stays hidden, which is how React streaming works.

**Rule A: an element with no box needs `display: contents`.** The first run failed: `ds-dialog` became an empty 18 px inline box on upgrade. `styles.css` now sets `ds-dialog { display: contents }`.

**Rule B: the server markup must already carry every attribute an enhancer would set.** A test page rendered a `ds-field` with no ids. The element added them before React hydrated, and dev mode reported "some attributes of the server rendered HTML didn't match" in all three browsers (production logs nothing and does not patch). With no ids and no JavaScript the input also has no accessible name.

### 4. Theme, mode, density, tone: yes

Computed styles of the open dialog, the same in all three browsers:

| Around the dialog | Panel fill    | Text          | Padding | Close height | Slotted button |
| ----------------- | ------------- | ------------- | ------- | ------------ | -------------- |
| Base, light       | 255, 255, 255 | 26, 29, 35    | 24 px   | 32 px        | 89, 89, 89     |
| Inside `inverse`  | 255, 255, 255 | 26, 29, 35    | 24 px   | 32 px        | 89, 89, 89     |
| Density `compact` | 255, 255, 255 | 26, 29, 35    | 21 px   | 28 px        | 89, 89, 89     |
| Mode `dark`       | 26, 29, 35    | 244, 245, 247 | 24 px   | 32 px        | 196, 196, 196  |
| Theme `aurora`    | 255, 255, 255 | 22, 26, 52    | 24 px   | 36 px        | 54, 85, 205    |

The raised tone inside an inverse section equals the raised tone outside it, as spec 4.2 wants. `dir` was not tested. Error text of a field directly on an inverse band is hard to read; that is the recorded exception in `tokens/contrast-pairs.json` (no on-inverse danger role), not something the elements change.

### 5. Wrappers: yes

- `tsc --strict` accepts the right props and `event.detail`, and rejects a wrong variant, a missing `label`, a non-boolean `open` and an unknown event prop.
- React events arrive through the `events` map: Escape and the close button both reach `onClose`, before and after navigation.
- Vue (`v-model`, `v-model:open`, slots) and Angular (`ControlValueAccessor`, `[(open)]`, content) wrappers were written from spec 2.9 and pass in three browsers with **no element change**.
- Limits: none of the three elements has an object or array property, so that path was not exercised. Vue's server renderer outputs the enhancers complete but leaves `ds-dialog` unrendered. Angular server rendering and Vue hydration were not run.

### 6. Size: yes

| Bundle (minified)                                    | gzip    | brotli  |
| ---------------------------------------------------- | ------- | ------- |
| Lit + `ds-dialog`                                    | 6,623 B | 5,988 B |
| All three elements + Lit                             | 7,148 B | 6,474 B |
| `ds-button` alone (no Lit)                           | 500 B   | 408 B   |
| `ds-field` alone (no Lit)                            | 611 B   | 527 B   |
| React: Dialog wrapper, hydrate support, Lit, element | 9,817 B |         |

The last row is what a React app downloads apart from React. It is close to 10 KB, so S78's budget should measure it separately.

## The other questions

- **Can enhancer wrappers be Server Components?** Yes. `Button` and `Field` have no `"use client"` and are used from a Server Component page and from a client component. The app needs one client component that imports the element definitions.
- **Can apps avoid `serverExternalPackages`?** Yes: the app built and served without it. The 2026-12-16 trial needed it.
- **Security headers:** the site's `Content-Security-Policy` (without `upgrade-insecure-requests`, as its local e2e build) gives no violation. Other headers of the site were not all copied. With `style-src 'self'` the server-rendered inline `<style>` is blocked and the dialog is unstyled, as spec 2.6 says.
- **React Compiler:** with `reactCompiler: true` the Next.js, server-rendering and theming tests (27 across three browsers) pass. This compiled wrappers in app source; prebuilt wrappers in `ui` would not be compiled.

## What the later sessions should take from this

1. **Spec 2.9 needs a decision (S77 or S80).** "A wrapper has no accessibility code" conflicts with rule B: the `Field` wrapper has to write `for`, `id`, `aria-describedby` and `aria-invalid`, and `Button` writes `aria-busy`, so that the server HTML is right. Suggested wording: a wrapper may render the markup the element would produce, and a test compares the two.
2. **S78:** run the dev server in the server-rendering checks; rule B's warning does not show in production.
3. **S80:** an enhancer never adds or removes nodes. The field's error paragraph is therefore always in the markup, empty when there is no error.
4. **S90:** the trial's dialog copies a hand-picked part of the raised-tone roles into its CSS. Generate that list and check it, as `check-tone-recipes` does for the classes.
5. **S76 or S81:** ship JSX types for the `ds-*` tags; the trial had to declare them.
6. **S78:** Playwright's `getByRole("dialog").getByRole(…)` does not find slotted content; locate it through the host.

## Wrapper code that passed

React, shadow element (client file):

```tsx
"use client";
import "@lit-labs/ssr-client/lit-element-hydrate-support.js"; // before lit
import * as React from "react";
import { createComponent, type EventName } from "@lit/react";
import { wrapCreateElement } from "@lit-labs/ssr-react";
import { DsDialog } from "ds-trial-elements";

if (typeof window === "undefined")
  (globalThis as { litSsrReactEnabled?: boolean }).litSsrReactEnabled = true;

export const Dialog = createComponent({
  react: { ...React, createElement: wrapCreateElement(React.createElement) },
  tagName: "ds-dialog",
  elementClass: DsDialog,
  events: { onClose: "ds-close" as EventName<CustomEvent<object>> },
});
```

React, enhancer (Server Component):

```tsx
export const Button = ({
  variant,
  loading,
  type = "button",
  ...props
}: ButtonProps) => (
  <ds-button variant={variant} loading={loading ? "" : undefined}>
    <button type={type} aria-busy={loading || undefined} {...props} />
  </ds-button>
);
```

Vue passes `".open": open` and `onDsClose` to `h("ds-dialog", …)`. Angular uses `[open]="open" (ds-close)="close()"` with `CUSTOM_ELEMENTS_SCHEMA`; a form with `FormsModule` uses `(ngSubmit)`.

## Not run

A screen reader, real Safari, a phone, Windows, the script-tag and polyfill route (covered on 2026-12-16), a server-rendered `open` dialog, and whether `ds-close` should fire when the app itself sets `open` to false.
