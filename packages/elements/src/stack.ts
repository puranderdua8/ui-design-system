import { define } from "./internal/define.js";
import { DsStyle } from "./internal/style.js";

export type DsStackGap = "xs" | "sm" | "md" | "lg" | "xl";
export type DsStackAlign = "start" | "center" | "end" | "stretch";

/**
 * A column with an even gap between its children. Styled by `styles.css`
 * alone, so it is finished before any script runs.
 *
 * @tagname ds-stack
 * @attr {"xs"|"sm"|"md"|"lg"|"xl"} [gap=md] - Space between the children.
 * @attr {"start"|"center"|"end"|"stretch"} [align=stretch] - Horizontal alignment of the children.
 * @slot - The children, laid out top to bottom.
 * @dsKind style
 * @dsWhen Content reads top to bottom with one spacing step between the parts.
 * @dsNotWhen The parts are list items; write a real list.
 * @dsPairsWith ds-text for the text inside it.
 * @dsAlso vertical, column, spacing, one below another
 * @dsExample
 * <ds-stack gap="sm">
 *   <ds-text variant="h2"><h2>Orders</h2></ds-text>
 *   <ds-text><p>The latest order of each customer.</p></ds-text>
 * </ds-stack>
 */
export class DsStack extends DsStyle {
  static override observedAttributes = ["gap", "align"];

  get gap(): DsStackGap {
    return (this.getAttribute("gap") as DsStackGap) ?? "md";
  }
  set gap(value: DsStackGap) {
    this.reflect("gap", value);
  }

  get align(): DsStackAlign {
    return (this.getAttribute("align") as DsStackAlign) ?? "stretch";
  }
  set align(value: DsStackAlign) {
    this.reflect("align", value);
  }
}

define("ds-stack", DsStack);

declare global {
  interface HTMLElementTagNameMap {
    "ds-stack": DsStack;
  }
}
