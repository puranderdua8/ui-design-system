// Serves index.html and this app's node_modules as plain files: no bundler.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
};

createServer(async (request, response) => {
  // normalize() on an absolute path cannot climb above "/".
  const url = new URL(request.url, "http://localhost").pathname;
  const pages = { "/": "/index.html", "/field": "/field.html" };
  const path = pages[url] ?? normalize(url);
  const served =
    Object.values(pages).includes(path) || path.startsWith("/node_modules/");
  try {
    if (!served) throw new Error("not served");
    const body = await readFile(join(import.meta.dirname, path));
    response
      .writeHead(200, {
        "content-type": types[extname(path)] ?? "application/octet-stream",
      })
      .end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain" }).end("not found");
  }
}).listen(Number(process.env.PORT ?? 4401), "127.0.0.1");
