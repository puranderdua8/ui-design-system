import { define } from "./internal/define.js";
import { DsEnhancer } from "./internal/enhancer.js";

export type DsInputSize = "xs" | "sm" | "md" | "lg" | "xl";

/**
 * A text input. It wraps a real `<input>` that stays in the page, so autofill,
 * submit, reset and the browser's validation work as usual.
 *
 * @tagname ds-input
 * @attr {"xs"|"sm"|"md"|"lg"|"xl"} [size=md] - Height, padding and text size.
 * @slot - One `<input>` of a type the user writes in.
 * @dsKind enhancer
 * @dsWhen The user writes one short value: a name, an email, a number.
 * @dsNotWhen The text runs over several lines, or is picked from a list.
 * @dsPairsWith ds-field, which gives the input its label, help and error.
 * @dsAlso text box, textbox, type, enter, email, password, search, number
 * @dsKeyboard The input's own.
 * @dsExample
 * <label for="name">Name</label>
 * <ds-input><input id="name" name="name" /></ds-input>
 */
export class DsInput extends DsEnhancer {
  static override observedAttributes = ["size"];

  get size(): DsInputSize {
    return (this.getAttribute("size") as DsInputSize) ?? "md";
  }
  set size(value: DsInputSize) {
    this.reflect("size", value);
  }
}

define("ds-input", DsInput);

declare global {
  interface HTMLElementTagNameMap {
    "ds-input": DsInput;
  }
}
