// The server has no HTMLElement; the class must still import there.
const Base = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

import { isOn } from "./boolean.js";

// The base of a style-only element: `styles.css` does all the work by tag and
// attribute, so this adds only the matching properties.
export class DsStyle extends Base {
  static observedAttributes: string[] = [];

  // Frameworks clear a property with undefined or null; that removes the
  // attribute, where `setAttribute` would write the word.
  protected reflect(name: string, value: string | null | undefined) {
    if (value == null) this.removeAttribute(name);
    else this.setAttribute(name, value);
  }

  protected reflectBoolean(name: string, value: unknown) {
    this.toggleAttribute(name, isOn(value));
  }

  connectedCallback() {
    // A property set before the element was defined would hide the accessor.
    const self = this as unknown as Record<string, unknown>;
    for (const name of (this.constructor as typeof DsStyle)
      .observedAttributes) {
      if (!Object.hasOwn(self, name)) continue;
      const value = self[name];
      delete self[name];
      self[name] = value;
    }
  }
}
