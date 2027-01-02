import { define } from "./internal/define.js";
import { DsStyle } from "./internal/style.js";

export type DsBadgeVariant =
  "neutral" | "accent" | "success" | "warning" | "info" | "danger";

/**
 * A short label on a thing: a status, a count, a category. It is not a control.
 * Styled by `styles.css` alone.
 *
 * @tagname ds-badge
 * @attr {"neutral"|"accent"|"success"|"warning"|"info"|"danger"} [variant=neutral] - What the label means.
 * @slot - A few words. The words carry the meaning, not the colour.
 * @dsKind style
 * @dsWhen Something has a state or a category that reads in a word or two.
 * @dsNotWhen The user can press or remove it; use a button.
 * @dsPairsWith ds-text beside it, naming the thing.
 * @dsAlso status, tag, pill, chip, count, paid, draft, new
 * @dsExample
 * <ds-badge variant="success">Paid</ds-badge>
 */
export class DsBadge extends DsStyle {
  static override observedAttributes = ["variant"];

  get variant(): DsBadgeVariant {
    return (this.getAttribute("variant") as DsBadgeVariant) ?? "neutral";
  }
  set variant(value: DsBadgeVariant) {
    this.reflect("variant", value);
  }
}

define("ds-badge", DsBadge);

declare global {
  interface HTMLElementTagNameMap {
    "ds-badge": DsBadge;
  }
}
