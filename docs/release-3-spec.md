# Release 3 spec: elements for every framework

The design behind [`PLAN.md`](PLAN.md). Session prompts name the sections to read; nobody needs to read the whole file. Decisions are D-165 to D-174. The reader-friendly version of this plan, with diagrams, is the [plan document](https://claude.ai/artifact/46uXVzSr5fV1XqEsdNczU9); **from the day this file is merged, this file wins** when the two disagree.

## 1. Outcome

A design system that can build a simple site, an online shop, a B2B dashboard, an interactive product or a heavily animated page, with contrast proven at build time. Everything a component does lives in a core with no framework in it. React gets the first wrapper; Vue, Angular and others can get one when it is needed.

| Measure                                | Today (1.0.0)       | Target at S139                                    |
| -------------------------------------- | ------------------- | ------------------------------------------------- |
| Component families                     | 25                  | About 70                                          |
| Core works without a framework         | No: React only      | Yes: tested in plain HTML with no React installed |
| Themes × modes with proven contrast    | 4                   | 10                                                |
| Kinds of product with a template       | 0                   | 7 templates across 5 kinds                        |
| Start-of-session reading for an agent  | About 50,000 tokens | Under 6,000                                       |
| Runtime dependencies of `ui`           | 13                  | No more than 3, with Radix gone                   |
| Content missing when JavaScript is off | Not recorded        | None on any template                              |
| CSS for a full page, compressed        | Not recorded        | Under 25 KB                                       |
| Response to a click or key press       | 200 ms budget       | 200 ms budget, every template                     |
| Accessibility                          | WCAG 2.2 AA         | Same, plus a screen-reader pass on every overlay  |

## 2. Architecture

### 2.1 Packages

Two core packages and one wrapper (D-170). The core never knows which framework is above it.

| Package                 | Holds                                                                                                         | Depends on      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- | --------------- |
| `@puranderdua/tokens`   | Themes, modes, density, springs as CSS variables; theme JSON; `contrast-pairs.json`. No framework, no script. | nothing         |
| `@puranderdua/elements` | Custom elements (`ds-*`), `styles.css`, `motion.css`, the manifest, the command line, templates, skills       | tokens, Lit     |
| `@puranderdua/ui`       | React wrappers with today's names and props                                                                   | elements, React |

`@puranderdua/ui` keeps every path in its `exports` map: `foundations.css` and `themes/*` are copied from the tokens package at build time, so an app on 1.x sees no difference.

### 2.2 Three kinds of element

Choose the kind before writing code. **Nothing that matters on first paint may depend on JavaScript.**

| Kind           | How it works                                                        | Before JavaScript loads                                 |
| -------------- | ------------------------------------------------------------------- | ------------------------------------------------------- |
| **Style only** | A tag and attributes, styled by `styles.css`: `<ds-stack gap="md">` | Finished                                                |
| **Enhancer**   | Wraps real HTML that stays in the page; adds wiring and behaviour   | Readable and usable                                     |
| **Shadow**     | Lit renders private markup; content comes in through slots          | Finished when server-rendered; otherwise reserved space |

How to choose:

1. No behaviour at all → style only.
2. It is, or contains, a form control, a button, a link or a table → enhancer. (A heading wrapped only for its look is style only: `<ds-text variant="h2"><h2>`, D-199.) A native form does not treat a button inside a shadow root as its submit button, and an `aria-labelledby`, `aria-describedby` or `for` id cannot cross a shadow boundary (it fails silently).
3. It floats above the page or needs markup the author should never see → shadow.

Enhancers extend a small base class of our own, not `LitElement`: Lit's server renderer writes a light-DOM Lit element into a shadow root by mistake (trial, 2026-12-16), and a light-DOM Lit element has no slots.

### 2.3 Conventions (settled in S77, D-197)

**Names and values**

- **Tags** `ds-<name>`. The prefix is fixed; a build option is deferred.
- **Attributes** are lowercase with a static list of values. `variant`, `size`, `tone` and `orientation` mean the same thing on every element. Booleans are present or absent.
- **Properties.** Every attribute has a property of the same name that reads the default when the attribute is absent, and setting it sets the attribute. A property set before the element is defined is kept.
- **Objects and arrays** are properties only, never attributes.
- **Events** are `ds-<verb>`, bubble, are composed, and carry `detail`. They report what the user did, not what the app set. A native event (`click`, `input`, `change`) is never renamed or re-dispatched.
- **Customising** is by attributes, `--ds-*` variables and `::part()`. Class names and `--_*` variables are private.

**Files** (in `packages/elements/src`)

| File                | Holds                                                                |
| ------------------- | -------------------------------------------------------------------- |
| `<name>.ts`         | The class `Ds<Name>`, its JSDoc, `define()` and the tag's type       |
| `<name>.css`        | A shadow element's own styles, imported by the class                 |
| `<name>.global.css` | Page styles in `@layer ds.components`, joined into `styles.css`      |
| `internal/`         | The bases `DsEnhancer` and `DsShadow`, `define()`, `emit()`; private |

**Behaviour**

- **Enhancers** extend `DsEnhancer`: they apply attributes in `sync()` and never add or remove a node.
- **Text that names or describes a control in the page** is written in the page (a slot), so ARIA ids can reach it. An element adds a missing id; an id the author wrote is used.
- **Registration.** `@puranderdua/elements/<name>.js` defines one element; the package entry defines them all. A tag already taken is left alone, and the page gets one warning.
- **Servers.** Every module imports in Node without a DOM library.
- **Not yet defined:** `styles.css` gives every shadow element a `:not(:defined)` rule that keeps the layout as it will be.
- **Manifest.** `dist/custom-elements.json`. From JSDoc: `@tagname`, `@attr`, `@slot`, `@csspart`, `@fires`, and `@dsKind`, `@dsWhen`, `@dsNotWhen`, `@dsPairsWith`, which appear under `ds`.

### 2.4 CSS

A component imports its stylesheet with the browser's own CSS module import (D-167):

```js
import sheet from "./dialog.css" with { type: "css" };

class DsDialog extends LitElement {
  static styles = sheet;
}
```

- One plain CSS file per component, using `var(--ds-*)` only. No Tailwind inside `packages/elements`.
- Shadow elements use short plain class names; the shadow root keeps them private.
- Style-only and enhancer elements use tag and attribute selectors, inside `@layer ds.components`, joined into `styles.css`.
- A tone must be expressed as variables, because utility classes and `.ds-tone-*` rules do not reach into a shadow root. Variables, `color` and `font` do.
- The site's own pages use `.module.css` files with hashed names. That is a different feature with a similar name.
- Tailwind becomes an optional bridge file for apps that want it.

### 2.5 Covering Safari

Chrome, Edge and Firefox support the import. Safari does not yet; Apple added it to [Safari Technology Preview 255](https://webkit.org/blog/18482/release-notes-for-safari-technology-preview-255/) on 22 October 2026. The source never changes; the cover depends on how the elements are loaded.

| Loaded as                                 | What covers Safari                                                                                     | Cost                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| npm package (default)                     | The build replaces the import with the CSS text as a Lit stylesheet                                    | None; no polyfill on the page          |
| Script tag or CDN, no build               | [`es-module-shims`](https://github.com/guybedford/es-module-shims), loaded only where the import fails | About 23 KB compressed, in Safari only |
| A stylesheet loaded on demand             | A ten-line helper: try the import, otherwise fetch the text into a `CSSStyleSheet`                     | Almost nothing                         |
| Node, for tests and rendering from source | Lit's hook: `node --import @lit-labs/ssr-dom-shim/register-css-hook.js`                                | None in the browser                    |

Never ask an app that installs from npm to add a polyfill. The working code for all four is in [`evidence/release-3-trial/`](evidence/release-3-trial/README.md).

**Remove it** when the oldest Safari we support has the import: drop the snippet from the docs and ship the import untouched.

### 2.6 Server rendering

Shadow elements are rendered on the server from the first release, as declarative shadow DOM (D-168). These rules are requirements; breaking any of them failed in the trial or is a documented limit.

1. **Wrappers are client files, pages are not.** Each React wrapper starts with `"use client"`. A Server Component can still import it and pass children. Never write the `<template>` in a Server Component: React reports a hydration error.
2. **Hydration support loads before Lit**, once, in the shared wrapper file (`@lit-labs/ssr-client/lit-element-hydrate-support.js`).
3. **Wrappers use `@lit/react` with `wrapCreateElement` from `@lit-labs/ssr-react`, and set `globalThis.litSsrReactEnabled = true` on the server.** Without the flag, props are silently missing from the server's HTML.
4. **Events go through the wrapper's `events` map.** React does not attach `on…` handlers to a bare custom element while hydrating.
5. **Rendering is synchronous.** The page loads data and passes it in; an element never fetches its own.
6. **`@lit-labs/nextjs` is not used.** Its peer range stops at Next.js 15 and the wrappers do not need it.
7. **Exact versions, behind one internal file.** Lit still [labels these packages experimental](https://lit.dev/docs/ssr/overview/). An upgrade is its own PR and must pass the server-rendering checks (S78).

Each server-rendered shadow element carries its own copy of its styles in the HTML, in an inline `<style>`. Two consequences: keep items that repeat (badges, table cells) style only, and a site's content security policy must allow inline styles (ours does).

**Other frameworks.** Lit lists integrations for Nuxt 3, Astro and Eleventy, and none for Angular. Server rendering there is worked out together with that framework's wrapper, not before.

### 2.7 How the React package gets there

1. **1.x:** nothing existing changes. New components arrive as elements with a wrapper exported from `ui`.
2. **Port (M31):** each of the 25 components is replaced inside, behind the same name and props. Its existing tests are the contract. This work is released only as `2.0.0-rc.*`; a `ui-1.x` branch cut at S113 carries fixes for 1.x.
3. **2.0.0:** Radix and the Tailwind requirement go. A guide and a codemod cover what could not stay the same, such as `className` on inner parts.

If S75 ends in no-go, the components stay in React with CSS Modules (`.module.css`), sections 2.2, 2.3, 2.5 and 2.6 fall away, and M27 to M31 are rewritten before they start.

### 2.8 What we take from CapsuleUI

Read at version 1.2.7 (MIT). We learn from the patterns and write new code; if any code is copied, its licence notice goes with it.

| CapsuleUI                                                     | Here                                                                   |
| ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Styles elements by tag and attribute from a normal stylesheet | **Keep:** it is why the style-only kind works without script           |
| One vocabulary for `variant`, `size`, `color`                 | **Keep**, checked by types                                             |
| Editor autocomplete data per component                        | **Keep**, generated from the manifest                                  |
| Choice of tag prefix                                          | **Keep** as a build option                                             |
| Copies source into the project, so fixes never arrive         | **Change:** versioned npm packages (D-055)                             |
| Button is a host with `role="button"` and never submits       | **Change:** a real `<button>` stays in the page                        |
| No tests, no type declarations                                | **Change:** three browsers, two consumer apps, types from the manifest |
| No reduced-motion or forced-colours rules                     | **Change:** both are in the per-component checklist                    |
| Unstyled, no proof of contrast                                | **Change:** our themes and contrast matrix                             |

### 2.9 The line between core and wrapper

| Belongs in the core (`tokens`, `elements`)                    | Belongs in a wrapper (`ui`)                          |
| ------------------------------------------------------------- | ---------------------------------------------------- |
| Looks, states, sizes, themes, motion                          | The framework's names for props and events           |
| Behaviour, keyboard, focus, form participation, accessibility | Passing objects as properties and text as attributes |
| Default strings, warnings, the rules for controlled values    | Refs, slots and children in the framework's own form |
| Types, described in the manifest                              | Server rendering and hydration for that framework    |

**The test:** if a bug could appear in React and not in plain HTML, the fix goes in the wrapper. Any other fix goes in the core. A wrapper has no styles, no state of its own and no accessibility code, with one exception (D-197): for server HTML, it may render the ids and ARIA attributes the element would set, and a test compares the two.

Two checks keep the line: `check-core` fails when a core package imports or depends on a framework, and the plain HTML consumer app has no React installed.

**Adding a wrapper later** (`@puranderdua/vue`, `@puranderdua/angular`):

1. Decide it is needed. Vue, Angular and Svelte can already [use the elements directly](https://custom-elements-everywhere.com/); a wrapper adds typed names, two-way binding in the framework's own style, and server rendering.
2. Write one template for the generator. The part that reads the manifest is shared (S81).
3. Add a consumer app for the framework to `consumers/`; the existing test file must pass unchanged.
4. Work out server rendering for it, or say in its README that shadow elements appear once the script runs.
5. Give it its own package, tag and version. It depends on `elements`, never on `ui`.

If step 2 needs a change to an element, the core was not finished. Fix the core.

## 3. Foundations

Everything here is CSS and JSON, so it does not depend on the framework decision.

### 3.1 Defaults for new tokens

A new `tokens/defaults/` set holds primitives a theme **may** override and does not have to define. The resolver reads it before the theme. The build also writes the defaults into `foundations.css` in a low-priority cascade layer, so a theme file generated by 1.0.0 keeps working with a newer `foundations.css`. This closes the gap D-100 left open (no default mechanism for primitives).

### 3.2 Dark mode

`tokens/modes/dark.json` lists only the roles that change and points them at other steps of the same theme, so all four themes get dark mode without new palettes. The CSS adds a `[data-ds-mode="dark"]` block beside the selector D-092 reserved, plus `system`, which follows `prefers-color-scheme`.

A role map that passed every contrast pair in all themes and modes in a private trial is in [`evidence/release-3-trial/dark-role-map.json`](evidence/release-3-trial/dark-role-map.json). Start from it. The one place the trial first failed was fields on coloured bands: a field needs its own text role (`input.fg`), because a tone re-points `text.primary` but not the field's fill, and its border must follow the tone.

### 3.3 Colour roles and states

- New roles: tonal and danger actions, soft accent (`accent.bg`, `accent.fg`), success, warning, info, a muted surface, `input.fg`, and six chart colours checked for colour-vision deficiency.
- One **state layer** recipe replaces per-state colour tokens on new variants: the content colour at 8% on hover, 10% on focus, 10% on press, 16% on drag.
- Every new role joins the contrast matrix for every tone it is used on, in both modes.

### 3.4 Motion tokens

- **Springs.** Stiffness and damping ratio live in the tokens as numbers. The build samples each into a CSS `linear()` curve and its settling time. Spatial springs move things and may overshoot; effects springs drive colour and opacity and never do. Three speeds each.
- **`tempo`** scales every duration. **`character`** per theme: Corporate crisp, Nature slow, Quirky and the flagship expressive.
- **One travel multiplier** becomes 0 under reduced motion: nothing moves, states still change at once or cross-fade.

### 3.5 Sizes, density, preferences

Controls gain `xs`, `lg`, `xl`. Type gains one fluid `hero` role. Corners gain steps and a nested-radius rule (inner = outer minus padding). Density (`compact`, `comfortable`, `spacious`) applies to any region. `prefers-contrast: more` raises borders and muted text. Targets stay at least 24 px in every density.

### 3.6 Attributes, not providers

`data-ds-theme`, `data-ds-mode`, `data-ds-density` and `dir` work on any element in any framework, and nest. `ThemeScope` stays for React and writes the same attributes.

### 3.7 Themes

Base, Corporate, Nature and Quirky stay as they are. One expressive flagship theme is added, because the grey default hides what the system can do. Its name is the maintainer's choice in S73.

## 4. Components

### 4.1 New families and their kind

The kind is a proposal until S77; changing one needs a line in DECISIONS.

| Group             | Style only                                                                                                                   | Enhancer                                                                                      | Shadow                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Actions and forms |                                                                                                                              | Button additions, IconButton, Switch, Textarea, NumberStepper, Combobox, DateField, FileInput |                                                       |
| Overlays          |                                                                                                                              |                                                                                               | Dialog, Popover, Menu, Tooltip, Toast, CommandPalette |
| Frame and data    | AppShell, NavItem, Breadcrumbs, Pagination, List, Stat, Badge, Avatar, Progress, Skeleton, EmptyState, Bento, Separator, Kbd | Table, Accordion, Carousel, Sparkline, LineChart, BarList                                     |                                                       |
| Motion            | Reveal, Parallax, Scene, SceneLayer, Shape, LoadingIndicator, Backdrop                                                       | TextReveal, Marquee, NumberTicker, PointerField                                               |                                                       |
| Assistant         | Message, ToolCall                                                                                                            | MessageList, PromptInput                                                                      |                                                       |

What each kind of product needs:

| To build             | Parts                                                                                                  | Proof                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| Simple websites      | Accordion, Badge, Avatar, Breadcrumbs, Separator, Bento                                                | Landing and article templates                  |
| Online shops         | Side sheet, NumberStepper, Carousel, Toast with undo, Progress                                         | Shop template: filter, add, cart, check out    |
| B2B dashboards       | AppShell, Table, Menu, CommandPalette, Stat, charts, Tooltip, Switch, Skeleton, EmptyState, Pagination | Dashboard template at compact density          |
| Interactive products | Dialog, Popover, Textarea, FileInput, Combobox, DateField, the assistant parts                         | Assistant template with streaming and approval |
| Animated sites       | The motion group                                                                                       | Story template with one pinned scene           |

### 4.2 Overlays

Built on the native `<dialog>` and `popover`, positioned with CSS anchor positioning ([Baseline since January 2026](https://web.dev/blog/web-platform-01-2026)); where it is missing, placed once by script on open. No dependency and no portal: they stay in place in the DOM, so the surrounding theme, mode, density and direction apply. An overlay always has the raised tone. Existing Select and AlertDialog keep Radix and `ScopedPortal` until M31.

An overlay's accessible name must be in the same root as the element that needs it: the shadow root holds the `<dialog>`, so the name comes from a `label` attribute or a heading the element renders itself, never from an id in the page.

### 4.3 Motion rules

1. Animate only `transform`, `opacity` and `clip-path`.
2. Scroll effects use CSS timelines ([supported in every major browser](https://infoq.com/news/2026/12/firefox-159-scroll-animations) since Firefox 159). No scroll listeners.
3. The resting state is the finished state, so print, old browsers and reduced motion show complete content.
4. Anything that moves by itself for more than five seconds has a pause button.
5. One bold moment per page.
6. `motion.css` is a separate import; a page that does not animate pays nothing.

Drag, gestures, physics and long scrubbed timelines need a library such as Motion or GSAP. We supply springs and durations as tokens those libraries can read, plus one worked example each, and never bundle them.

### 4.4 Per-component checklist

A component is finished when every line is true:

- [ ] Its kind (2.2) is written in the manifest, with a reason if it differs from 4.1.
- [ ] One CSS file, `--ds-*` only; no raw colour, size or `z-index`.
- [ ] Typed attributes, properties, events, slots and parts, all in the manifest.
- [ ] Three lines of guidance: when to use it, when not to, what it goes with.
- [ ] Every user-visible string is an attribute or property with an English default.
- [ ] Unit test, keyboard test and axe test pass.
- [ ] Layout and environment tests pass in Chromium, Firefox and WebKit: right-to-left, forced colours, print, reduced motion, inside a flex row.
- [ ] Every theme, light and dark, on every tone it is allowed on; new roles are in the contrast matrix.
- [ ] Targets are at least 24 px in every density.
- [ ] JavaScript off: content is readable (style only, enhancer) or server-rendered (shadow).
- [ ] Server-rendering checks pass (shadow).
- [ ] The consumer test passes in plain HTML and in Next.js.
- [ ] No logic in the wrapper: everything it does is mapping (2.9).
- [ ] React wrapper, generated; a story with a usage and accessibility note; exported; CHANGELOG line.
- [ ] Looked at by a person or in a screenshot at 375 px and 1280 px, light and dark.

## 5. AI layer

One agent, a few short skills, one command that gives facts, one command that checks the result. No specialist agents. Two users: an agent that **builds with** the system and an agent that **works on** it.

### 5.1 Manifest

The build writes a [Custom Elements Manifest](https://custom-elements-manifest.open-wc.org/) from the source. The same file produces the React wrappers (and later any other), types, editor autocomplete, the gallery and the command line's answers. A component without its three lines of guidance fails CI. It ships in the npm package, so the facts match the installed version.

### 5.2 Command line

| Command                                        | Answers                                                                    |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| `npx @puranderdua/elements find "pick a date"` | Which component fits                                                       |
| `… show Dialog`                                | Import, attributes, keyboard, one example for the framework in the project |
| `… template dashboard`                         | A page that already works, to copy and change                              |
| `… tokens motion`                              | Token names and what they are for                                          |
| `… check src`                                  | What breaks the system, with file, line and fix                            |
| `… init`                                       | Writes a short block into `AGENTS.md` and `CLAUDE.md`                      |

No answer is longer than 60 lines. Plain text by default, `--json` for scripts.

### 5.3 The checker's six rules

Plain code, same answer every time, exit code 1 on a finding:

1. raw colours, arbitrary Tailwind values, or default palette classes such as `bg-red-500`
2. a component, attribute or value that does not exist
3. a raw `<button>`, `<input>` or `<table>` used without its component around it
4. an icon-only control without a label
5. animation of width, height, top or left
6. raw `z-index`

### 5.4 Skills

Each is under 80 lines, does one job, points to the command line for facts and ends with a check that must pass. Maintainer skills live in `.claude/skills/`; builder skills ship in `packages/elements/skills/`.

| Skill            | For         | Job                                                        | Finished when                                              |
| ---------------- | ----------- | ---------------------------------------------------------- | ---------------------------------------------------------- |
| `add-component`  | Maintainers | Choose the kind, then roles, code, CSS, tests, story, docs | The checklist in 4.4 is complete                           |
| `close-session`  | Maintainers | Run checks, write the handoff, commit, open the PR         | `check-handoff` passes                                     |
| `compose-screen` | Builders    | Pick a template, choose the frame, replace content, states | `check` passes; seen at 375 px and 1280 px, light and dark |
| `make-theme`     | Builders    | Brand colour to a full theme                               | Contrast passes in both modes                              |
| `add-motion`     | Builders    | Choose one moment, pick the primitive, set reduced motion  | `check` passes; seen with reduced motion on                |

A skill starts from failures: run the task without it, write at least three tests for what goes wrong, then add the fewest instructions that fix it.

### 5.5 Handoff

`docs/HANDOFF.md` is rewritten, not appended to, at the end of every session, and has at most 40 lines:

```markdown
# Handoff

Updated: S<n>, commit <sha>

## Now

What is true on the branch, in two lines.

## Next

S<n+1>: task. Read: the files it needs.

## Do not repeat

What was tried and failed, and why.

## Open

What needs the maintainer.

## Proof

The commands that were run and their results.
```

`scripts/check-handoff.mjs` fails when the file is too long, a heading is missing or the commit does not exist. `PROGRESS.md` stays as the archive: searched when needed, never read whole. DECISIONS gets a one-line index.

### 5.6 A second agent

Only for checking, only at the end of a milestone, only with a fresh context: it gets the plan section, the diff and the rules, not the builder's conversation. This is how S60 worked.

### 5.7 Evals

Twelve fixed prompts in `evals/prompts/`, such as "a settings page with a danger zone" and "a hero with one scroll moment". Each runs three times. The score counts checker errors, invented attributes, raw elements and tokens used. Run before each release. A skill that does not improve the score is deleted.

## 6. Templates

Written as plain HTML with elements, then shown in each framework: landing, story, shop, dashboard, article, settings, assistant. Each has a written visual idea before any code and is judged by looking at it.

## 7. Order of verification

Cheap checks first: types, `check`, unit and axe, then layout in three browsers, then the two consumer apps, then server rendering. Then someone looks at the result. A fresh-context review happens once per milestone.

## 8. Risks

| Risk                                                       | How it is handled                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Breadth lowers quality                                     | The checklist in 4.4 has no exceptions; stopping after M28 is a planned option                              |
| Lit's experimental server packages change or break         | Exact versions behind one file; server-rendering checks on every upgrade; only shadow elements rely on them |
| Shadow DOM breaks labels, errors or forms                  | Form controls are enhancers; only self-contained parts use shadow DOM                                       |
| Two systems side by side for a long time                   | Same tokens; each component has one owner at a time; M31 has a fixed list and an end                        |
| The React API cannot be kept for a component               | Recorded as a 2.0.0 change with a codemod, never changed silently in 1.x                                    |
| Three packages drift apart                                 | Released together from one commit; `clean-install` installs all three tarballs                              |
| Older browsers lack anchor positioning or scroll timelines | Overlays are placed once by script; scroll effects simply do not run                                        |
| Generic-looking templates                                  | A written visual idea first; judged by looking                                                              |
| Nobody outside uses it                                     | T1 and T2 with real people; the Builder is public from S63                                                  |

## 9. Left out on purpose

- Specialist AI agents, and an MCP server until a tool without a command line needs one.
- React Native.
- Vue, Angular and other wrapper packages, **for now**. The core is built so they can be added when someone needs one (2.9).
- A general chart library: for more than lines and bars we supply colours and axis tokens to a library of your choice.
- Copy-in component source (D-055 stays).
- A rich text editor, an editable data grid and a scheduling calendar. Each is a product of its own.
- Moving the site off Next.js. It is the strictest test of the elements; revisit after 2.0.0.
