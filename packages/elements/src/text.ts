import { define } from "./internal/define.js";
import { DsStyle } from "./internal/style.js";

export type DsTextVariant =
  "body" | "lead" | "caption" | "label" | "display" | "h1" | "h2" | "h3";

/**
 * A type role. `variant` sets the look; the tag you write inside keeps the
 * meaning. For a heading, wrap a real one:
 * `<ds-text variant="h2"><h2>Title</h2></ds-text>`. The element never replaces
 * it. Styled by `styles.css` alone.
 *
 * @tagname ds-text
 * @attr {"body"|"lead"|"caption"|"label"|"display"|"h1"|"h2"|"h3"} [variant=body] - The type role.
 * @slot - Text, or one `<p>`, `<label>` or heading that holds it.
 * @dsKind style
 * @dsWhen Running text, a caption, a label's look or a heading's look.
 * @dsNotWhen The text is a control's label inside a form field; use the field.
 * @dsPairsWith ds-stack to space one block from the next.
 * @dsAlso paragraph, typography, copy, font size, small print
 * @dsExample
 * <ds-text variant="lead"><p>Orders from the last thirty days.</p></ds-text>
 */
export class DsText extends DsStyle {
  static override observedAttributes = ["variant"];

  get variant(): DsTextVariant {
    return (this.getAttribute("variant") as DsTextVariant) ?? "body";
  }
  set variant(value: DsTextVariant) {
    this.reflect("variant", value);
  }
}

define("ds-text", DsText);

declare global {
  interface HTMLElementTagNameMap {
    "ds-text": DsText;
  }
}
