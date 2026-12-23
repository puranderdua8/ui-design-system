# @puranderdua/elements

Web components (`ds-*`) built with [Lit](https://lit.dev), for plain HTML and any framework. **No elements yet:** they arrive in the next releases.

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
