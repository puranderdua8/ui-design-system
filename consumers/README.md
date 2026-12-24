# Consumer apps

Apps that install the packed tarballs, never the workspace (spec 2.9, 7). They are
outside the pnpm workspace and use npm.

```bash
pnpm check:consumers
```

It needs the network (npm installs) and Playwright's three browsers. `REUSE=1`
skips packing and installing, so do not use it after a change in `packages/`.

| Folder  | What it proves                                                  |
| ------- | --------------------------------------------------------------- |
| `html/` | tokens and elements with no framework and no bundler            |
| `next/` | Next.js through `ui`, and server rendering (`ssr.spec.ts`, 2.6) |

`rig.spec.ts` runs against every app. To add an app, add a folder with:

- `package.json` with a `start` script that serves on `$PORT` (and `build`, if it
  has a build);
- `consumer.json`: `{ "url": "http://127.0.0.1:<port>" }`.

The app shows the same page as `html/index.html`. The other keys of
`consumer.json` are optional: `devUrl` (the dev server, started with
`npm run dev`) and `ssr` (run `ssr.spec.ts` against this app).

The `Badge` wrapper comes from the packed `ui`. The Tooltip wrapper in
`next/ds/` is a stand-in: `ui` does not ship its shadow wrappers yet (D-202).
`next/ds/probe.tsx` is a test-only element: no shipped element has an array
property yet.
