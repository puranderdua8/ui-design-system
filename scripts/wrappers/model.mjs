// The half of the wrapper generator that reads the elements manifest (spec 2.9).
// It knows no framework: a template turns this model into one framework's files.
const pascal = (name) =>
  name.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());

export const readModel = (manifest) =>
  manifest.modules
    .flatMap((module) => module.declarations)
    .filter((declaration) => declaration.tagName)
    .map((declaration) => {
      const { tagName, name, ds, attributes = [], events = [] } = declaration;
      const file = tagName.replace(/^ds-/, "");
      if (!ds?.kind) throw new Error(`${tagName} has no @dsKind`);
      return {
        tag: tagName,
        file,
        name: pascal(file),
        className: name,
        kind: ds.kind,
        attributes: attributes.map((attribute) => ({
          name: attribute.name,
          boolean: attribute.type?.text === "boolean",
        })),
        events: events.map((event) => ({
          name: event.name,
          type: event.type?.text ?? "Event",
        })),
      };
    })
    .sort((a, b) => a.tag.localeCompare(b.tag));
