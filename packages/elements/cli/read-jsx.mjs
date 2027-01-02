// JSX and TSX into the checker's model (rules.mjs). Lines are 1-based.
import { parse } from "@babel/parser";

const PAINT = new Set(["fill", "stroke", "color", "stopColor", "floodColor"]);
const ICON_PACKAGES =
  /^(lucide-react|react-icons|@radix-ui\/react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons\/)/;

const nameOf = (node) => {
  if (node.type === "JSXMemberExpression")
    return `${nameOf(node.object)}.${node.property.name}`;
  if (node.type === "JSXNamespacedName")
    return `${node.namespace.name}:${node.name.name}`;
  return node.name;
};

// The value when it is written out, else null.
const literal = (node) => {
  if (!node) return null;
  if (node.type === "StringLiteral") return node.value;
  if (node.type === "NumericLiteral") return String(node.value);
  if (node.type === "UnaryExpression" && node.operator === "-") {
    const value = literal(node.argument);
    return value === null ? null : `-${value}`;
  }
  if (node.type === "TemplateLiteral" && !node.expressions.length)
    return node.quasis[0].value.raw;
  if (node.type === "JSXExpressionContainer") return literal(node.expression);
  return null;
};

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function readJsx(source) {
  const ast = parse(source, {
    sourceType: "module",
    plugins: ["jsx", "typescript"],
    errorRecovery: true,
  });
  const model = {
    elements: [],
    strings: [],
    comments: ast.comments.map((c) => ({
      line: c.loc.end.line,
      text: c.value,
    })),
    errors: [],
    icons: new Set(),
  };

  // A style object: `{ zIndex: 10 }` is read as `z-index: 10`.
  const style = (object) => {
    for (const property of object.properties ?? []) {
      if (property.type === "SpreadElement") continue;
      const key = property.key.name ?? property.key.value;
      if (typeof key !== "string") continue;
      const values =
        property.value.type === "ConditionalExpression"
          ? [property.value.consequent, property.value.alternate]
          : [property.value];
      for (const value of values.map(literal))
        if (value !== null)
          model.strings.push({
            kind: "css",
            value: `${key.startsWith("--") ? key : kebab(key)}: ${value}`,
            line: property.loc.start.line,
          });
    }
  };

  const attribute = (node) => {
    if (node.type === "JSXSpreadAttribute")
      return { name: "...", value: null, line: node.loc.start.line };
    const name = nameOf(node.name);
    const line = node.loc.start.line;
    const value = node.value === null ? true : literal(node.value);
    const expression = node.value?.expression;
    if (name === "style" && expression?.type === "ObjectExpression")
      style(expression);
    else if (typeof value === "string") {
      if (name === "style") model.strings.push({ kind: "css", value, line });
      else if (PAINT.has(name))
        model.strings.push({ kind: "paint", value, line });
    }
    return { name, value, line };
  };

  // `parent` is the nearest JSX element, also through {expressions}.
  const visit = (node, parent) => {
    if (Array.isArray(node)) {
      for (const child of node) visit(child, parent);
      return;
    }
    if (typeof node?.type !== "string") return;
    if (
      node.type === "ImportDeclaration" &&
      ICON_PACKAGES.test(node.source.value)
    )
      for (const { local } of node.specifiers) model.icons.add(local.name);
    // Class names live in cva maps and cn() calls too, so every string counts.
    if (node.type === "StringLiteral")
      model.strings.push({
        kind: "class",
        value: node.value,
        line: node.loc.start.line,
      });
    if (node.type === "TemplateElement")
      model.strings.push({
        kind: "class",
        value: node.value.raw,
        line: node.loc.start.line,
      });
    if (node.type === "JSXElement") {
      const element = {
        tag: nameOf(node.openingElement.name),
        line: node.openingElement.loc.start.line,
        parent,
        children: [],
        text: "",
        attrs: node.openingElement.attributes.map(attribute),
      };
      parent?.children.push(element);
      model.elements.push(element);
      for (const child of node.children) {
        if (child.type === "JSXText") element.text += child.value.trim();
        // A comment is not content; any other expression may be words.
        if (
          child.type === "JSXExpressionContainer" &&
          !["JSXEmptyExpression", "JSXElement"].includes(child.expression.type)
        )
          element.text += literal(child) ?? wordsOf(child.expression);
      }
      visit(node.openingElement.attributes, parent);
      visit(node.children, element);
      return;
    }
    for (const key of Object.keys(node))
      if (!["loc", "leadingComments", "trailingComments"].includes(key))
        visit(node[key], parent);
  };

  visit(ast.program, null);
  return model;
}

// `{busy && <Spinner />}` shows no words; `{label}` may.
function wordsOf(node) {
  if (node.type === "JSXElement" || node.type === "NullLiteral") return "";
  if (node.type === "LogicalExpression") return wordsOf(node.right);
  if (node.type === "ConditionalExpression")
    return wordsOf(node.consequent) + wordsOf(node.alternate);
  return "x";
}
