// Writes dist/attributes.d.ts from the manifest: the attributes of every tag, as
// types with no framework in them. An app builds its own JSX or template types
// from this map. Run after `cem analyze`.
import { readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../packages/elements/dist/", import.meta.url);
const manifest = JSON.parse(
  readFileSync(new URL("custom-elements.json", dist), "utf8"),
);

const tags = manifest.modules
  .flatMap((m) => m.declarations)
  .filter((d) => d.tagName)
  .sort((a, b) => a.tagName.localeCompare(b.tagName))
  .map(({ tagName, attributes = [] }) => {
    const lines = attributes.map(({ name, type }) => {
      // A boolean attribute is present (the empty string) or absent.
      const value = type.text === "boolean" ? '""' : type.text;
      return `    ${JSON.stringify(name)}?: ${value};`;
    });
    return `  ${JSON.stringify(tagName)}: {\n${lines.join("\n")}\n  };`;
  });

writeFileSync(
  new URL("attributes.d.ts", dist),
  `// Generated from custom-elements.json.\nexport interface DsElementAttributes {\n${tags.join("\n")}\n}\n`,
);
writeFileSync(new URL("attributes.js", dist), "export {};\n");
