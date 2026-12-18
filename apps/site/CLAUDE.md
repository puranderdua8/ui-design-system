# apps/site — site and Builder rules

The Next.js consumer of the package: the product home, `/about`, the Builder (`/build`, Studio at `/build/studio`) and the showcase (`/components`, `/components/[category]`). Its design is in [`docs/builder-spec.md`](../../docs/builder-spec.md).

- Install `@puranderdua/ui` from **npm at a pinned version**, never `workspace:*`.
- Use components from `@puranderdua/ui` only. The guardrails in [`packages/ui/CLAUDE.md`](../../packages/ui/CLAUDE.md) apply here too (one recorded exception to DOM order: the Builder's wide view, D-164).
- Themes live only in tokens: never hand-write a theme value; apply a generated theme JSON map.
- **Builder rules (D-104, D-144):** every Guided string comes from `src/content/builder.ts` and uses no technical word; anything read from a URL, a file or storage is untrusted and must pass the value grammar; when audiences conflict, the least technical person wins in Guided.
