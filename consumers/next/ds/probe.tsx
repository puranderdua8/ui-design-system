"use client";

// A test-only shadow element: no shipped element has an array property yet, and
// that is where a wrapper without the server flag fails.
import { createComponent, react, type EventName } from "./create";
import { LitElement, html } from "lit";

class DsProbe extends LitElement {
  static override properties = {
    label: { reflect: true },
    items: { attribute: false },
  };

  declare label: string;
  declare items: string[];

  constructor() {
    super();
    this.label = "";
    this.items = [];
  }

  override render() {
    return html`${this.items.map(
      (item) =>
        html`<button
          type="button"
          @click=${() =>
            this.dispatchEvent(
              new CustomEvent("ds-pick", { detail: { item } }),
            )}
        >
          ${item}
        </button>`,
    )}`;
  }
}

if (!customElements.get("ds-probe")) customElements.define("ds-probe", DsProbe);

export const Probe = createComponent({
  react,
  tagName: "ds-probe",
  elementClass: DsProbe,
  events: { onPick: "ds-pick" as EventName<CustomEvent<{ item: string }>> },
});
