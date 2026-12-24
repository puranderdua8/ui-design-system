// Builds the elements and serves both outputs as plain files: no bundler, which
// would transform the CSS import these tests are about.
// Usage: node test/server.mjs <port>
import { cp, readFile, realpath, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { buildElements } from "../../../scripts/build-elements.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".out/one");
const two = join(here, ".out/two");
buildElements(join(here, "../src"), out);
// A second copy of the package at another version, for the duplicate test.
await cp(out, two, { recursive: true, force: true });
await writeFile(
  join(two, "internal/version.js"),
  'export const version = "9.9.9";\n',
);

// lit's own dependencies sit beside it in pnpm's store.
const modules = join(here, "../node_modules");
const store = dirname(await realpath(join(modules, "lit")));
const shims = await realpath(join(modules, "es-module-shims"));
const tokens = join(here, "../../tokens/src/generated");
const roots = {
  "/one/": out,
  "/two/": two,
  "/dist/": join(here, "../dist"),
  "/tokens/": tokens,
  "/npm/es-module-shims/": shims,
  "/npm/": store,
};

const imports = Object.fromEntries(
  [
    ["lit", "lit/index.js"],
    ["lit-html", "lit-html/lit-html.js"],
    ["lit-element/lit-element.js", "lit-element/lit-element.js"],
    ["@lit/reactive-element", "@lit/reactive-element/reactive-element.js"],
  ].map(([name, file]) => [name, `/npm/${file}`]),
);
for (const name of ["lit", "lit-html", "@lit/reactive-element"])
  imports[`${name}/`] = `/npm/${name}/`;

// The snippet from the README, for the untouched build without a bundler.
const polyfill = `<script type="module">
  import("data:text/css,", { with: { type: "css" } }).catch(() => {
    const s = document.createElement("script");
    s.src = "/npm/es-module-shims/dist/es-module-shims.js";
    document.head.append(s);
  });
</script>`;

const body = `<main style="display:grid;gap:1.5rem;justify-items:start;padding:4rem 1rem">
  <form id="form" action="/default.html">
    <ds-button><button type="submit">Save</button></ds-button>
    <ds-button variant="secondary" size="sm"><button type="button">Cancel</button></ds-button>
    <ds-button id="busy" loading><button type="submit">Saving</button></ds-button>
    <ds-button><button type="button" disabled>Disabled</button></ds-button>
  </form>
  <ds-tooltip id="plain">
    <ds-button><button type="button">Archive</button></ds-button>
    <span slot="content">Hidden from lists, not deleted</span>
  </ds-tooltip>
  <p id="help">Opens in this tab.</p>
  <ds-tooltip id="authored" placement="bottom">
    <a href="#help" aria-describedby="help own">Help</a>
    <span slot="content" id="own">Read the guide</span>
  </ds-tooltip>
  <div data-ds-mode="dark" style="background:var(--ds-surface-canvas);color:var(--ds-text-primary);padding:3rem 1rem;justify-self:stretch">
    <ds-button><button type="button">Dark</button></ds-button>
    <ds-button variant="secondary"><button type="button">Dark secondary</button></ds-button>
    <ds-tooltip id="dark"><ds-button><button type="button">Dark hint</button></ds-button><span slot="content">On a dark surface</span></ds-tooltip>
  </div>
</main>`;

const page = (modules, extra = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ds elements</title>
<link rel="stylesheet" href="/tokens/layers.css">
<link rel="stylesheet" href="/tokens/themes/base.css">
<link rel="stylesheet" href="/one/styles.css">
<style>body{margin:0;background:var(--ds-surface-canvas);color:var(--ds-text-primary);font-family:var(--ds-font-family-body)}</style>
<script type="importmap">${JSON.stringify({ imports })}</script>
${extra}
${modules.map((m) => `<script type="module" src="${m}"></script>`).join("\n")}
</head>
<body>${body}</body>
</html>`;

const sample = `<ds-stack id="stack" gap="lg">
  <ds-text variant="h2" id="title"><h2>Orders</h2></ds-text>
  <ds-text id="body"><p>Body text</p></ds-text>
  <ds-text variant="caption" id="caption">Caption</ds-text>
  <ds-text hidden>Not shown</ds-text>
  <div>
    <ds-badge id="neutral">Draft</ds-badge>
    <ds-badge variant="accent">New</ds-badge>
    <ds-badge variant="success" id="success">Paid</ds-badge>
    <ds-badge variant="warning">Due</ds-badge>
    <ds-badge variant="info">Sent</ds-badge>
    <ds-badge variant="danger">Failed</ds-badge>
  </div>
</ds-stack>`;

// The style-only elements, on a page with no script at all.
const style = `${page([]).split("<body>")[0]}<body><main style="padding:1rem">
${sample}
<div id="dark" data-ds-mode="dark" style="background:var(--ds-surface-canvas);padding:1rem">${sample.replaceAll(/ id="\w+"/g, "")}</div>
<div id="compact" data-ds-density="compact"><ds-stack><span>a</span><span>b</span></ds-stack></div>
</main></body></html>`;

// ds-field and ds-input. `?script=off` serves the same markup with no script.
const fields = `<main style="display:grid;padding:2rem 1rem;max-inline-size:24rem">
<form id="form" action="/field.html" style="display:grid;gap:1rem">
  <ds-field id="f-name"><label for="full-name">Full name</label><ds-input><input id="full-name" name="name"></ds-input></ds-field>
  <ds-field id="f-email"><label>Email</label><ds-input><input type="email" name="email" autocomplete="email" required></ds-input><p slot="description">We send the receipt here.</p></ds-field>
  <ds-field id="f-city"><label for="city">City</label><ds-input><input name="city"></ds-input></ds-field>
  <ds-field id="f-country"><label for="nation">Country</label><ds-input><input id="country" name="country"></ds-input></ds-field>
  <ds-field id="f-user"><label>Username</label><ds-input><input name="user" aria-describedby="ask"></ds-input><p slot="description">Letters only.</p><p slot="error">That name is taken.</p><p id="ask">Ask us if unsure.</p></ds-field>
  <ds-field><label>Plan</label><select name="plan"><option>Free</option><option>Paid</option></select><p slot="description">You can change it later.</p></ds-field>
  <ds-field><label>Note</label><textarea name="note"></textarea><p slot="error">Write a note.</p></ds-field>
  <div><ds-button><button type="submit">Save</button></ds-button> <ds-button variant="secondary"><button type="reset">Reset</button></ds-button></div>
</form>
</main>`;
const withBody = (modules, content) =>
  `${page(modules).split("<body>")[0]}<body>${content}</body></html>`;

const pages = {
  "/field.html": withBody(["/one/index.js"], fields),
  "/field-off.html": withBody([], fields),
  "/style.html": style,
  "/default.html": page(["/one/index.js"]),
  "/native.html": page(["/one/native/index.js"], polyfill),
  "/twice.html": page(["/one/index.js", "/two/index.js"]),
};
const types = { ".js": "text/javascript", ".css": "text/css" };

createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  let path = normalize(url.pathname);
  if (url.searchParams.get("script") === "off") path = "/field-off.html";
  const send = (status, type, body) =>
    response.writeHead(status, { "content-type": type }).end(body);
  if (path in pages) return send(200, "text/html", pages[path]);
  const prefix = Object.keys(roots).find((p) => path.startsWith(p));
  if (!prefix) return send(404, "text/plain", "not found");
  try {
    const body = await readFile(join(roots[prefix], path.slice(prefix.length)));
    send(200, types[extname(path)] ?? "application/octet-stream", body);
  } catch {
    send(404, "text/plain", "not found");
  }
}).listen(Number(process.argv[2]), "127.0.0.1");
