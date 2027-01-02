// One function per command. Each returns the text lines and the data of --json.
import { catalog, framework, lookup, tokens } from "./facts.mjs";

export const LIMIT = 60;
const RUN = "npx @puranderdua/elements";
const PACKAGE = "@puranderdua/elements";

// ---------------------------------------------------------------- find

const STOP = new Set(
  "a an and are as at be by can do for from have how i in is it its let me my need of on one or so some that the their them this to user users want way we with you".split(
    " ",
  ),
);
const stem = (word) =>
  word.length > 3 ? word.replace(/(ing|ed|es|s)$/, "") : word;
const words = (text = "") =>
  text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !STOP.has(word))
    .map(stem);

export function find(query, { project = framework() } = {}) {
  const asked = [...new Set(words(query))];
  const scored = catalog().map((item) => {
    const facts = [item.element?.ds, item.react];
    const text = (key) => facts.map((f) => f?.[key] ?? "").join(" ");
    // A word counts once, in the field where it says the most.
    const fields = [
      [5, words(`${item.name} ${item.name.toLowerCase()}`)],
      [4, words(text("also"))],
      [2, words(text("when"))],
      [0.5, words(text("pairsWith"))],
    ];
    // A whole phrase ("error message") says more than its words apart.
    const phrases = text("also")
      .split(",")
      .map(words)
      .filter((p) => p.length > 1 && p.every((word) => asked.includes(word)));
    const score = asked.reduce(
      (sum, word) =>
        sum + (fields.find(([, list]) => list.includes(word))?.[0] ?? 0),
      phrases.length ? 3 : 0,
    );
    return { item, score };
  });
  const found = scored
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, 5)
    .map(({ item }) => describe(item, project));
  if (!found.length)
    return {
      code: 1,
      data: [],
      lines: [
        `Nothing fits "${query}". Say what the user does or sees, or list all:`,
        catalog()
          .map((item) => item.name)
          .join(", "),
      ],
    };
  return {
    data: found,
    lines: [
      ...found.flatMap(({ name, use, when }) => [`${name} (${use})  ${when}`]),
      "",
      `Details: ${RUN} show <name>`,
    ],
  };
}

// What a project of this kind writes for the component.
function describe(item, project) {
  const react = project === "react" && item.react;
  const use = react
    ? "React"
    : item.element
      ? item.element.tagName
      : "React only";
  const { when } = (react ? item.react : item.element?.ds) ?? item.react;
  return { name: item.name, use, when };
}

// ---------------------------------------------------------------- show

const guidance = ({ when, notWhen, pairsWith, keyboard }) => [
  `Use when: ${when}`,
  `Not when: ${notWhen}`,
  `Goes with: ${pairsWith}`,
  ...(keyboard ? [`Keyboard: ${keyboard}`] : []),
];

// The components an example names, so the import line cannot drift from it.
const imports = (example) => [
  ...new Set([...example.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1])),
];

const list = (title, items, line) =>
  items?.length ? ["", `${title}:`, ...items.map(line)] : [];

const views = {
  react({ name, react }) {
    const example = react.example.join("\n");
    return [
      `${name} (React, @puranderdua/ui)`,
      "",
      ...guidance(react),
      "",
      "Load once, in the app's CSS entry:",
      '  @import "tailwindcss";',
      '  @import "@puranderdua/ui/foundations.css";',
      '  @import "@puranderdua/ui/themes/base.css";',
      "",
      "Import:",
      `  import { ${imports(example).join(", ")} } from "@puranderdua/ui";`,
      "",
      "Example:",
      ...react.example.map((line) => `  ${line}`),
      "",
      "All props: the types of @puranderdua/ui.",
    ];
  },
  html({ name, element }) {
    const { tagName, ds, file } = element;
    const about = element.description?.split("\n").join(" ");
    return [
      `${name} (<${tagName}>, ${PACKAGE})`,
      ...(about ? [about] : []),
      "",
      ...guidance(ds),
      "",
      "Load once:",
      '  import "@puranderdua/tokens/themes/base.css";',
      `  import "${PACKAGE}/styles.css";`,
      ...(ds.kind === "style"
        ? ["  (styles.css is enough; no script)"]
        : [`  import "${PACKAGE}/${file}";`]),
      ...list(
        "Attributes",
        element.attributes,
        (a) =>
          `  ${a.name}: ${a.type.text}${a.default ? `, default ${a.default.replaceAll('"', "")}` : ""}. ${a.description ?? ""}`,
      ),
      ...list("Events", element.events, (e) => `  ${e.name}: ${e.description}`),
      ...list(
        "Slots",
        element.slots,
        (s) => `  ${s.name || "(default)"}: ${s.description}`,
      ),
      "",
      "Example:",
      ...ds.example.split("\n").map((line) => `  ${line}`),
    ];
  },
};

export function show(name, { project = framework() } = {}) {
  const item = lookup(name);
  if (!item)
    return {
      code: 1,
      data: null,
      lines: [
        `No component "${name}". Try: ${RUN} find "what it should do"`,
        catalog()
          .map((i) => i.name)
          .join(", "),
      ],
    };
  const view = project === "react" && item.react ? "react" : "html";
  if (view === "html" && !item.element)
    return {
      code: 1,
      data: { name: item.name, framework: "react", ...item.react },
      lines: [
        `${item.name} is a React component only (@puranderdua/ui); there is no element yet.`,
        "",
        ...guidance(item.react),
      ],
    };
  const source = view === "react" ? item.react : item.element;
  return {
    data: { name: item.name, framework: view, ...source },
    lines: views[view](item),
  };
}

// ---------------------------------------------------------------- tokens

const short = (text) => (text.length > 40 ? `${text.slice(0, 39)}…` : text);

export function token(query) {
  // Components use roles, never the raw colour scale.
  const roles = tokens().filter((t) => !t.name.startsWith("--ds-color-"));
  const groups = {};
  for (const { name } of roles) {
    const group = name.split("-")[3];
    groups[group] = (groups[group] ?? 0) + 1;
  }
  const overview = Object.entries(groups)
    .map(([group, count]) => `${group} (${count})`)
    .join(", ");
  const wanted = query?.replace(/^(var\()?--ds-|\)$/g, "");
  const found = wanted
    ? roles.filter((t) => `-${t.name.slice(5)}-`.includes(`-${wanted}-`))
    : [];
  if (!found.length)
    return {
      code: query ? 1 : 0,
      data: groups,
      lines: [
        query ? `No token group "${query}".` : "Token groups:",
        overview,
        "",
        `Colours are roles (surface, text, action, feedback, …), not a colour scale.`,
        `Names: ${RUN} tokens <group>`,
      ],
    };
  const shown = found.length > LIMIT - 3 ? LIMIT - 4 : found.length;
  return {
    data: found,
    lines: [
      "Values: base theme, light. Write var(--ds-…), never the value.",
      ...found
        .slice(0, shown)
        .map(
          (t) => `${t.name}  ${short(t.value)}${t.about ? `  ${t.about}` : ""}`,
        ),
      ...(shown < found.length
        ? [
            `… ${found.length - shown} more. Narrow it, e.g. ${found[shown].name.slice(5)}`,
          ]
        : []),
    ],
  };
}

// ------------------------------------------------------------- template

export const template = (name) => ({
  code: name ? 1 : 0,
  data: [],
  lines: [
    name
      ? `No template "${name}": there are no templates yet.`
      : "No templates yet.",
  ],
});
