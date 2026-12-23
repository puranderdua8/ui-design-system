// Builds the sample element and serves both outputs as plain files: no bundler,
// which would transform the CSS import this test is about.
// Usage: node test/server.mjs <port>
import { readFile, realpath } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { buildElements } from "../../../scripts/build-elements.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".out");
buildElements(join(here, "sample"), out);

// lit's own dependencies sit beside it in pnpm's store.
const modules = join(here, "../node_modules");
const store = dirname(await realpath(join(modules, "lit")));
const shims = await realpath(join(modules, "es-module-shims"));
const roots = {
  "/out/": out,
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

const page = (module, extra = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>ds-sample</title>
<script type="importmap">${JSON.stringify({ imports })}</script>
${extra}
<script type="module" src="${module}"></script>
</head>
<body><ds-sample>Sample</ds-sample></body>
</html>`;

const pages = {
  "/default.html": page("/out/ds-sample.js"),
  "/native.html": page("/out/native/ds-sample.js", polyfill),
};
const types = { ".js": "text/javascript", ".css": "text/css" };

createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname);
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
