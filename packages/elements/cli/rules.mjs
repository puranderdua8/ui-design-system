// The six rules (spec 5.3). They see only the model of a reader:
//   elements  { tag, line, parent, children, text, attrs: [{name, value, line}] }
//             value is a string, `true` when bare, `null` when computed
//   strings   { kind: "class" | "css" | "paint", value, line }
//   icons     names imported from an icon package (JSX only)
const RUN = "npx @puranderdua/elements";

const HUES =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PALETTE = new RegExp(
  `^(bg|text|border(-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|accent|caret|decoration|divide|placeholder)-((${HUES})-\\d{2,3}|white|black)(/.+)?$`,
);
const ARBITRARY = /^-?[a-z][a-z0-9-]*-\[(.+)\](\/.+)?$/;
const RAW_COLOUR =
  /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\((?!\s*(var|from)\b)/i;
const NAMED_COLOUR =
  /(^|\s)(white|black|red|green|blue|yellow|orange|purple|pink|gr[ae]y)(\s|$)/i;
const COLOUR_PROPERTY =
  /^(color|background|background-color|border(-\w+)?(-color)?|outline(-color)?|fill|stroke|box-shadow)$/;
// The user's own colours in forced-colours mode: no token stands for them.
const SYSTEM =
  /^(Canvas|CanvasText|LinkText|VisitedText|ButtonFace|ButtonText|ButtonBorder|Field|FieldText|Highlight|HighlightText|GrayText|Mark|MarkText)$/;
const MOVES_LAYOUT = /(^|[\s,])(width|height|top|left)(?=$|[\s,])/;

const colourFix = `use a token: ${RUN} tokens surface (or text, action, feedback)`;

// The last part of a class: "md:hover:bg-red-500" is "bg-red-500". A colon
// inside brackets belongs to the value.
function utility(token) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    if (token[i] === "[" || token[i] === "(") depth++;
    else if (token[i] === "]" || token[i] === ")") depth--;
    else if (token[i] === ":" && !depth) start = i + 1;
  }
  return token.slice(start).replace(/^!|!$/g, "");
}

// Declarations and @keyframes bodies of a piece of CSS, with their lines.
function declarations({ value, line }) {
  const css = value.replace(/\/\*[\s\S]*?\*\//g, (c) =>
    c.replace(/[^\n]/g, " "),
  );
  const lineAt = (index) => line + css.slice(0, index).split("\n").length - 1;
  const frames = [];
  for (const match of css.matchAll(/@keyframes[^{]*\{/g)) {
    let depth = 1;
    let end = match.index + match[0].length;
    for (; end < css.length && depth; end++)
      depth += css[end] === "{" ? 1 : css[end] === "}" ? -1 : 0;
    frames.push([match.index, end]);
  }
  return [...css.matchAll(/(?<=^|[;{}])(\s*)([-\w]+)\s*:\s*([^;{}]+)/g)].map(
    (match) => {
      const index = match.index + match[1].length;
      return {
        property: match[2].toLowerCase(),
        value: match[3].trim(),
        line: lineAt(index),
        keyframes: frames.some(([from, to]) => index > from && index < to),
      };
    },
  );
}

function styles(model, report) {
  for (const string of model.strings) {
    if (string.kind === "paint") {
      if (RAW_COLOUR.test(string.value))
        report(
          "raw-value",
          string.line,
          `raw colour "${string.value}"`,
          colourFix,
        );
    } else if (string.kind === "css") {
      for (const { property, value, line, keyframes } of declarations(string)) {
        const moves =
          (keyframes && /^(width|height|top|left)$/.test(property)) ||
          (/^(transition(-property)?|will-change)$/.test(property) &&
            MOVES_LAYOUT.test(value));
        if (moves)
          report(
            "layout-animation",
            line,
            `animates layout: ${property}: ${value}`,
            "animate transform or opacity",
          );
        if (property === "z-index" && /^-?\d+/.test(value))
          report(
            "z-index",
            line,
            `raw z-index ${value}`,
            "drop it: overlays use the top layer; else name a variable",
          );
        // A custom property is where a theme writes its values.
        if (property.startsWith("--")) continue;
        if (
          RAW_COLOUR.test(value) ||
          (COLOUR_PROPERTY.test(property) && NAMED_COLOUR.test(value))
        )
          report(
            "raw-value",
            line,
            `raw colour in ${property}: ${value}`,
            colourFix,
          );
      }
    } else classes(string, report);
  }
}

function classes({ value, line }, report) {
  for (const token of value.split(/\s+/)) {
    const name = utility(token);
    if (/^-?z-(\d+|\[(?!.*var\().*\])$/.test(name))
      report(
        "z-index",
        line,
        `raw z-index class ${name}`,
        "drop it: overlays use the top layer; else name a variable",
      );
    else if (/^transition-\[/.test(name)) {
      if (MOVES_LAYOUT.test(name.slice(12, -1).replaceAll("_", " ")))
        report(
          "layout-animation",
          line,
          `animates layout: ${name}`,
          "animate transform or opacity",
        );
    } else if (PALETTE.test(name))
      report("raw-value", line, `default palette class ${name}`, colourFix);
    else {
      const arbitrary = ARBITRARY.exec(name)?.[1];
      if (
        arbitrary &&
        !/var\(--|^--/.test(arbitrary) &&
        !SYSTEM.test(arbitrary)
      )
        report(
          "raw-value",
          line,
          `arbitrary value ${name}`,
          `use a scale class or var(--ds-…): ${RUN} tokens`,
        );
    }
  }
}

// Allowed on any element, so never "unknown".
const GLOBAL =
  /^(\.\.\.|class|className|classList|id|style|slot|part|hidden|inert|role|title|lang|dir|translate|tabindex|tabIndex|autofocus|autoFocus|popover|key|ref|is|exportparts|draggable|contenteditable|contentEditable|suppressHydrationWarning|dangerouslySetInnerHTML|children)$|^(data-|aria-|on)/;

function unknown(model, { components }, report) {
  const elements = new Map(
    components
      .filter((item) => item.element)
      .map((item) => [item.element.tagName, item.element]),
  );
  for (const { tag, line, attrs } of model.elements) {
    if (!tag.startsWith("ds-")) continue;
    const element = elements.get(tag);
    if (!element) {
      report(
        "unknown",
        line,
        `<${tag}> does not exist`,
        `${RUN} find "what it should do"`,
      );
      continue;
    }
    const known = new Map((element.attributes ?? []).map((a) => [a.name, a]));
    for (const attr of attrs) {
      if (GLOBAL.test(attr.name)) continue;
      const fix = `${RUN} show ${tag}`;
      const attribute = known.get(attr.name);
      if (!attribute) {
        const list = [...known.keys()].join(", ") || "none";
        report(
          "unknown",
          attr.line,
          `<${tag}> has no attribute "${attr.name}" (it has: ${list})`,
          fix,
        );
        continue;
      }
      const values = [...attribute.type.text.matchAll(/"([^"]*)"/g)].map(
        (m) => m[1],
      );
      if (
        values.length &&
        typeof attr.value === "string" &&
        !values.includes(attr.value)
      )
        report(
          "unknown",
          attr.line,
          `${attr.name}="${attr.value}" is not a value of <${tag}> (${values.join(", ")})`,
          fix,
        );
    }
  }
}

const has = (element, test) => {
  for (let up = element.parent; up; up = up.parent)
    if (test(up.tag)) return true;
  return false;
};
const attr = (element, name) => element.attrs.find((a) => a.name === name);

// Which component wraps this raw tag. None, no finding.
function wanted(element) {
  const { tag } = element;
  if (tag === "button") return "Button";
  if (tag === "table") return "Table";
  if (tag !== "input") return null;
  const type = attr(element, "type");
  if (type && typeof type.value !== "string") return null;
  switch (type?.value ?? "text") {
    case "checkbox":
      return "Checkbox";
    case "radio":
      return "RadioGroup";
    case "range":
      return "Slider";
    case "text":
    case "email":
    case "password":
    case "search":
    case "tel":
    case "url":
    case "number":
      return "Input";
    default:
      return null;
  }
}

function raw(model, { components, jsx }, report) {
  for (const element of model.elements) {
    const name = wanted(element);
    const item = name && components.find((c) => c.name === name);
    if (!item) continue;
    const tag = item.element?.tagName;
    const react = jsx && item.react ? name : null;
    // There is no element for it, and this file is not React.
    if (!tag && !react) continue;
    if (has(element, (up) => up === tag || up === react)) continue;
    report(
      "raw-element",
      element.line,
      `raw <${element.tag}> without its component`,
      react
        ? `use <${react}> from @puranderdua/ui: ${RUN} show ${name}`
        : `wrap it in <${tag}>: ${RUN} show ${name}`,
    );
  }
}

const CONTROLS = new Set(["button", "a", "ds-button", "Button", "Link"]);
const LABELS = new Set(["aria-label", "aria-labelledby", "title", "..."]);

// Something a screen reader can read inside.
function named(element, icons) {
  if (/[\p{L}\p{N}]/u.test(element.text)) return true;
  if (element.attrs.some((a) => LABELS.has(a.name) && a.value !== ""))
    return true;
  if (element.tag === "img") return Boolean(attr(element, "alt")?.value ?? "");
  const icon =
    element.tag === "svg" ||
    element.tag === "i" ||
    icons.has(element.tag) ||
    /Icon$/.test(element.tag);
  if (icon) return element.children.some((child) => child.tag === "title");
  // A component of the project may well render words.
  if (/^[A-Z]|\./.test(element.tag) && !CONTROLS.has(element.tag)) return true;
  // A span or div hidden from everyone names nothing.
  return element.children.some(
    (child) =>
      attr(child, "aria-hidden")?.value !== "true" && named(child, icons),
  );
}

function icons(model, report) {
  const set = model.icons ?? new Set();
  for (const element of model.elements) {
    const { tag, children, attrs } = element;
    if (!CONTROLS.has(tag)) continue;
    // The child is the control then, and <ds-button> only styles it.
    if (attr(element, "asChild")) continue;
    if (tag === "ds-button" && children.some((c) => CONTROLS.has(c.tag)))
      continue;
    // A link without an address is not a control.
    if (tag === "a" && !attr(element, "href")) continue;
    if (attrs.some((a) => a.name === "dangerouslySetInnerHTML")) continue;
    if (element.attrs.some((a) => LABELS.has(a.name) && a.value !== ""))
      continue;
    // A label outside the control names it: <label for="id">.
    const id = attr(element, "id")?.value;
    if (
      id &&
      model.elements.some((e) =>
        ["for", "htmlFor"].some((name) => attr(e, name)?.value === id),
      )
    )
      continue;
    const words =
      /[\p{L}\p{N}]/u.test(element.text) ||
      children.some(
        (child) =>
          child.tag === "slot" ||
          (attr(child, "aria-hidden")?.value !== "true" && named(child, set)),
      );
    if (!words)
      report(
        "icon-label",
        element.line,
        `<${tag}> has only an icon and no name`,
        'add aria-label="what it does"',
      );
  }
}

export function apply(model, context, report) {
  styles(model, report);
  unknown(model, context, report);
  raw(model, context, report);
  icons(model, report);
}
