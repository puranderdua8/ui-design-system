// A shadow element that exists only to prove the two builds. Not shipped, and
// not the pattern for real elements: S77 sets that.
import { html, LitElement } from "lit";
import sheet from "./ds-sample.css" with { type: "css" };

export class DsSample extends LitElement {
  static override styles = sheet;

  override render() {
    return html`<p class="text"><slot></slot></p>`;
  }
}

if (!customElements.get("ds-sample"))
  customElements.define("ds-sample", DsSample);
