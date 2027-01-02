import { define } from "./internal/define.js";
import { DsEnhancer } from "./internal/enhancer.js";

const CONTROL =
  "input:not([type=hidden], [type=submit], [type=reset], [type=button], [type=image]), select, textarea";
let count = 0;

/**
 * A form field. It wires a real `<label>` and control that stay in the page to
 * the help and error text: ids, `aria-describedby` and `aria-invalid`. An id
 * you wrote is used. For a page without JavaScript, write the control's `id`
 * and the label's `for` yourself.
 *
 * @tagname ds-field
 * @slot - A `<label>` and one control: a `ds-input`, `<select>` or `<textarea>`.
 * @slot description - Help text for the control.
 * @slot error - The error message. While it has text and is not hidden, the control is invalid.
 * @dsKind enhancer
 * @dsWhen The user types or picks one value in a form.
 * @dsNotWhen Several controls answer one question; use a `<fieldset>`.
 * @dsPairsWith ds-input, a plain select or textarea, ds-button to submit.
 * @dsAlso form field, label, error message, help text, validation, required
 * @dsKeyboard The control's own; a click on the label focuses the control.
 * @dsExample
 * <ds-field>
 *   <label for="email">Email</label>
 *   <ds-input><input id="email" name="email" type="email" required
 *     aria-describedby="email-help" /></ds-input>
 *   <p slot="description" id="email-help">We send the receipt here.</p>
 * </ds-field>
 */
export class DsField extends DsEnhancer {
  protected override observed: MutationObserverInit = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["hidden", "id", "for", "aria-describedby"],
  };
  // The ids of this field's own messages, also the ones no longer shown.
  #messages = new Set<string>();
  #invalid = new WeakSet<Element>();
  #warned = false;

  protected override sync() {
    const control = this.querySelector<HTMLInputElement>(CONTROL);
    if (!control) return;
    const label = this.querySelector<HTMLLabelElement>(":scope > label");
    this.#name(control, label);

    const shown: string[] = [];
    let invalid = false;
    for (const kind of ["description", "error"]) {
      const text = this.querySelector<HTMLElement>(`:scope > [slot="${kind}"]`);
      if (!text) continue;
      if (!text.id) text.id = `${control.id}-${kind}`;
      this.#messages.add(text.id);
      if (kind === "error" && !text.hasAttribute("role"))
        text.setAttribute("role", "alert");
      if (text.hidden || !text.textContent?.trim()) continue;
      shown.push(text.id);
      invalid ||= kind === "error";
    }

    const now = control.getAttribute("aria-describedby") ?? "";
    const others = now
      .split(/\s+/)
      .filter((id) => id && !this.#messages.has(id));
    const next = [...shown, ...others].join(" ");
    if (next !== now) {
      if (next) control.setAttribute("aria-describedby", next);
      else control.removeAttribute("aria-describedby");
    }

    // Only what the field added is the field's to remove.
    if (invalid) {
      if (control.getAttribute("aria-invalid") !== "true") {
        this.#invalid.add(control);
        control.setAttribute("aria-invalid", "true");
      }
    } else if (this.#invalid.delete(control)) {
      control.removeAttribute("aria-invalid");
    }
  }

  // The control's id wins: it is the one in the page, so there is no second id
  // to disagree with. Only a label that points somewhere else is a mistake.
  #name(control: HTMLInputElement, label: HTMLLabelElement | null) {
    const wanted = label?.htmlFor;
    if (!control.id) {
      const free = wanted && !document.getElementById(wanted);
      control.id = free ? wanted : `ds-field-${++count}`;
    }
    if (!label || label.htmlFor === control.id) return;
    if (!label.htmlFor && label.contains(control)) return;
    if (label.htmlFor && !this.#warned) {
      this.#warned = true;
      console.warn(
        `@puranderdua/elements: <ds-field> has a label with for="${label.htmlFor}", but its control has id="${control.id}". The label now points at the control.`,
      );
    }
    label.htmlFor = control.id;
  }
}

define("ds-field", DsField);

declare global {
  interface HTMLElementTagNameMap {
    "ds-field": DsField;
  }
}
