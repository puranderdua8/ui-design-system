// HTML into the checker's model (rules.mjs). Lines are 1-based.
import { parse } from "parse5";

const PAINT = new Set(["fill", "stroke", "color", "stop-color", "flood-color"]);

export function readHtml(source) {
  const model = { elements: [], strings: [], comments: [], errors: [] };

  const visit = (node, parent) => {
    const at = node.sourceCodeLocation;
    if (node.nodeName === "#comment")
      model.comments.push({ line: at.endLine, text: node.data });
    if (node.nodeName === "#text") {
      if (parent && node.value.trim()) parent.text += node.value.trim();
      return;
    }
    let element = parent;
    if (node.tagName) {
      element = {
        tag: node.tagName,
        line: at?.startLine ?? parent?.line ?? 1,
        parent,
        children: [],
        text: "",
        attrs: node.attrs.map(({ name, value }) => ({
          name,
          value,
          line: at?.attrs?.[name]?.startLine ?? at?.startLine ?? 1,
        })),
      };
      parent?.children.push(element);
      model.elements.push(element);
      for (const { name, value, line } of element.attrs)
        if (name === "class")
          model.strings.push({ kind: "class", value, line });
        else if (name === "style")
          model.strings.push({ kind: "css", value, line });
        else if (PAINT.has(name))
          model.strings.push({ kind: "paint", value, line });
    }
    if (node.tagName === "script") return;
    if (node.tagName === "style") {
      const text = node.childNodes[0];
      if (text)
        model.strings.push({
          kind: "css",
          value: text.value,
          line: text.sourceCodeLocation.startLine,
        });
      return;
    }
    for (const child of (node.content ?? node).childNodes ?? [])
      visit(child, element);
  };

  visit(parse(source, { sourceCodeLocationInfo: true }), null);
  return model;
}
