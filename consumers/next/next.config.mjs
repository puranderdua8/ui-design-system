export default {
  // `next dev` would otherwise write an AGENTS.md into the app.
  agentRules: false,
  // The dev server is opened by address, not as "localhost".
  allowedDevOrigins: ["127.0.0.1"],
  // `next start` and `next dev` run side by side.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
};
