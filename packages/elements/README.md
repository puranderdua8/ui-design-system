# @puranderdua/elements

Web components (`ds-*`) built with [Lit](https://lit.dev), for plain HTML and any framework.

| Element      | Use it for                                    |
| ------------ | --------------------------------------------- |
| `ds-badge`   | A status or category in a word or two         |
| `ds-button`  | An action: wraps your own `<button>` or `<a>` |
| `ds-field`   | A label, help and error around one control    |
| `ds-input`   | A text input: wraps your own `<input>`        |
| `ds-stack`   | A column with an even gap                     |
| `ds-text`    | A type role, around your own tag              |
| `ds-tooltip` | A short hint for a control                    |

`ds-badge`, `ds-stack` and `ds-text` need only `styles.css`, not the script. A heading stays yours; `ds-text` wraps it:

```html
<ds-text variant="h2"><h2>Orders</h2></ds-text>
```

A form field keeps your own label and control. `ds-field` adds the ids and ARIA you left out; for a page without JavaScript, write `for`, `id` and `aria-describedby` yourself, as here:

```html
<ds-field>
  <label for="email">Email</label>
  <ds-input
    ><input
      id="email"
      type="email"
      name="email"
      required
      aria-describedby="email-help"
  /></ds-input>
  <p slot="description" id="email-help">We send the receipt here.</p>
</ds-field>
```

An error is `<p slot="error" role="alert">`: while it has text and is not hidden, the control is `aria-invalid`. The required mark follows the control's `required`. A plain `<select>` or `<textarea>` goes where `ds-input` is.

The attributes of every tag are typed in `@puranderdua/elements/attributes.js` (`DsElementAttributes`, types only).

Load a theme from `@puranderdua/tokens` and `@puranderdua/elements/styles.css`, then the elements:

```js
import "@puranderdua/tokens/themes/base.css";
import "@puranderdua/elements/styles.css";
import "@puranderdua/elements";
```

With Tailwind, declare the layer order before any stylesheet, so your utility classes win over the element styles:

```css
@layer theme, base, ds, components, utilities;
```

```html
<ds-button variant="secondary"
  ><button type="button">Archive</button></ds-button
>

<ds-tooltip>
  <ds-button><button type="button">Archive</button></ds-button>
  <span slot="content">Hidden from lists, not deleted</span>
</ds-tooltip>
```

On a server, `ds-tooltip` is not supported yet. The other elements are plain tags around your own markup; a server can write them as they are. `ds-tooltip` has a shadow root, which React would have to render through Lit's server packages, and those depend on a `parse5` with a security advisory ([GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)).

`custom-elements.json` lists every attribute, property, event, slot and part.

## Command line

For people and coding agents. It answers from the installed version, without the network.

```bash
npx @puranderdua/elements find "choose a country from a long list"
npx @puranderdua/elements show Select
npx @puranderdua/elements tokens surface
npx @puranderdua/elements check src
npx @puranderdua/elements init
```

`show` answers with React when the project has `react` and `@puranderdua/ui` has the component, otherwise with HTML (`--framework` overrides). `init` writes a short block into `AGENTS.md` and `CLAUDE.md`. `--json` is for scripts.

`check` reads `.jsx`, `.tsx`, `.js` and `.html` files and exits 1 on a finding. It reports raw colours, arbitrary values and default palette classes; `ds-*` tags, attributes and values that do not exist; a raw `<button>` or `<input>` without its component; an icon-only control without a name; animation of width, height, top or left; and raw `z-index`. React props are left to TypeScript. To keep a line, say why on the line above: `ds-allow raw-value: next/og has no site CSS`.

## The two builds

The package ships each element twice:

- `@puranderdua/elements/<name>.js`: the default. The CSS is inlined, so a bundler or app needs nothing extra.
- `@puranderdua/elements/native/<name>.js`: untouched. It imports its stylesheet with the browser's CSS module import.

## Using `native/` without a bundler

Safari does not support the CSS module import yet. Load [`es-module-shims`](https://github.com/guybedford/es-module-shims) only where the import fails, before your module scripts, and map `lit` with an import map:

```html
<script type="module">
  import("data:text/css,", { with: { type: "css" } }).catch(() => {
    const s = document.createElement("script");
    s.src = "/vendor/es-module-shims.js";
    document.head.append(s);
  });
</script>
```

With a strict content security policy, test the import with a small `.css` file of your own instead of the `data:` address.
