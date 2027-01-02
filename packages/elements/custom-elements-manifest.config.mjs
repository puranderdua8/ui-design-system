// Writes dist/custom-elements.json (spec 5.1). Our own facts sit under `ds` on
// each element: its kind and three lines of guidance, from JSDoc tags. The
// React components of `ui` have no source here, so their lines come from
// guidance/react.json and sit under the manifest's own `ds.react`.
import react from "./guidance/react.json" with { type: "json" };

const TAGS = {
  dsKind: "kind",
  dsWhen: "when",
  dsNotWhen: "notWhen",
  dsPairsWith: "pairsWith",
};

const dsFields = {
  name: "ds-fields",
  analyzePhase({ ts, node, moduleDoc }) {
    if (!ts.isClassDeclaration(node)) return;
    const found = {};
    for (const tag of ts.getJSDocTags(node)) {
      const key = TAGS[tag.tagName.text];
      if (key) found[key] = ts.getTextOfJSDocComment(tag.comment)?.trim();
    }
    if (!Object.keys(found).length) return;
    moduleDoc.declarations.find((d) => d.name === node.name.text).ds = found;
  },
  // Point at the published files, not at the sources.
  packageLinkPhase({ customElementsManifest }) {
    const published = (path) =>
      path?.replace(/^\/?src\//, "").replace(/\.ts$/, ".js");
    const walk = (value) => {
      if (!value || typeof value !== "object") return;
      // Private and protected members are not part of the element.
      if (Array.isArray(value.members))
        value.members = value.members.filter(
          (m) =>
            !m.name.startsWith("#") &&
            !["private", "protected"].includes(m.privacy),
        );
      for (const key of ["path", "module"])
        if (typeof value[key] === "string") value[key] = published(value[key]);
      Object.values(value).forEach(walk);
    };
    walk(customElementsManifest);
    customElementsManifest.ds = { react };
  },
};

export default {
  globs: ["src/**/*.ts"],
  exclude: ["src/**/*.d.ts"],
  outdir: "dist",
  litelement: true,
  plugins: [dsFields],
};
