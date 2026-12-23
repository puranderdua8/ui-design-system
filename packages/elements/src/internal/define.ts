import { version } from "./version.js";

type Versioned = CustomElementConstructor & { dsVersion?: string };

// One flag for the page, shared by every copy of the package.
const warned = Symbol.for("@puranderdua/elements.duplicate");

// Registers an element unless the tag is taken. A second copy of the package
// leaves the first in place and warns once (spec 2.3).
export const define = (tag: string, element: Versioned) => {
  if (typeof customElements === "undefined") return;
  element.dsVersion = version;
  const existing = customElements.get(tag) as Versioned | undefined;
  if (!existing) return void customElements.define(tag, element);
  const page = globalThis as { [warned]?: boolean };
  if (existing === element || page[warned]) return;
  page[warned] = true;
  console.warn(
    `@puranderdua/elements: <${tag}> is already defined by version ${existing.dsVersion ?? "unknown"}, so version ${version} is ignored. Load one version per page.`,
  );
};
