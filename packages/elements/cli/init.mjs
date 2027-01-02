// `init`: a marked block in AGENTS.md and CLAUDE.md. A second run replaces it.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const START = "<!-- ds:start -->";
const END = "<!-- ds:end -->";
const RUN = "npx @puranderdua/elements";

const BLOCK = `${START}
## Design system

This project uses @puranderdua. Ask it before writing UI; do not guess names or values.

- Which component: \`${RUN} find "what the user does"\`
- How to write it: \`${RUN} show <name>\`
- Colours, spacing, motion: \`${RUN} tokens <group>\`
- Use a component where one exists, and only the attributes and props it has.
- Style with the tokens (\`var(--ds-…)\`), never a raw colour or size.
- Before you finish: \`${RUN} check <folder>\` must pass.
${END}`;

// Returns the new text, or null when the markers are broken.
function withBlock(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start === -1 && end === -1) {
    const gap = !text ? "" : text.endsWith("\n") ? "\n" : "\n\n";
    return `${text}${gap}${BLOCK}\n`;
  }
  if (start === -1 || end < start) return null;
  return text.slice(0, start) + BLOCK + text.slice(end + END.length);
}

export function init(root) {
  const lines = [];
  let code = 0;
  for (const name of ["AGENTS.md", "CLAUDE.md"]) {
    const path = join(root, name);
    const text = existsSync(path) ? readFileSync(path, "utf8") : "";
    // Claude would read the block twice.
    if (name === "CLAUDE.md" && /^@(\.\/)?AGENTS\.md\s*$/m.test(text)) {
      lines.push(`${name}: imports AGENTS.md, left as it is`);
      continue;
    }
    const next = withBlock(text);
    if (next === null) {
      code = 1;
      lines.push(`${name}: has one ds marker without the other; fix it first`);
    } else if (next === text) {
      lines.push(`${name}: up to date`);
    } else {
      writeFileSync(path, next);
      lines.push(`${name}: written`);
    }
  }
  return { code, data: lines, lines };
}
