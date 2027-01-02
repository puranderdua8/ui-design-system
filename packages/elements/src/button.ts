import { define } from "./internal/define.js";
import { DsEnhancer } from "./internal/enhancer.js";

export type DsButtonVariant = "primary" | "secondary";
export type DsButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

/**
 * A button. It wraps a real `<button>` (or a link) that stays in the page, so
 * forms, autofill and pages without JavaScript work as usual.
 *
 * @tagname ds-button
 * @attr {"primary"|"secondary"} [variant=primary] - How much the action stands out.
 * @attr {"xs"|"sm"|"md"|"lg"|"xl"} [size=md] - Height, padding and text size.
 * @attr {boolean} loading - Marks the button busy and blocks its clicks and form submit.
 * @slot - One `<button>` or `<a href>`.
 * @dsKind enhancer
 * @dsWhen The user starts an action: save, send, delete, open.
 * @dsNotWhen The click only goes to another page; write a plain link.
 * @dsPairsWith ds-tooltip for a short hint; a form, through the inner button's type.
 * @dsAlso submit, click, press, send, save, call to action, loading, spinner
 * @dsKeyboard Enter or Space presses the inner button; while loading, neither does.
 * @dsExample
 * <ds-button variant="secondary" size="sm">
 *   <button type="button">Archive</button>
 * </ds-button>
 */
export class DsButton extends DsEnhancer {
  static override observedAttributes = ["variant", "size", "loading"];
  #busy = false;

  constructor() {
    super();
    // Capture on the host runs before any listener on the button, and a
    // cancelled click does not submit the form.
    this.addEventListener?.(
      "click",
      (event) => {
        if (!this.loading) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
  }

  get variant(): DsButtonVariant {
    return (this.getAttribute("variant") as DsButtonVariant) ?? "primary";
  }
  set variant(value: DsButtonVariant) {
    this.reflect("variant", value);
  }

  get size(): DsButtonSize {
    return (this.getAttribute("size") as DsButtonSize) ?? "md";
  }
  set size(value: DsButtonSize) {
    this.reflect("size", value);
  }

  get loading() {
    return this.hasAttribute("loading");
  }
  set loading(value: boolean) {
    this.reflectBoolean("loading", value);
  }

  protected override sync() {
    const control = this.querySelector(":scope > :is(button, a)");
    if (!control) return;
    if (this.loading) {
      control.setAttribute("aria-busy", "true");
      this.#busy = true;
    } else if (this.#busy) {
      control.removeAttribute("aria-busy");
      this.#busy = false;
    }
  }
}

define("ds-button", DsButton);

declare global {
  interface HTMLElementTagNameMap {
    "ds-button": DsButton;
  }
}
