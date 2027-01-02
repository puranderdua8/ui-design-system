import { html, type PropertyValues } from "lit";
import { isOn } from "./internal/boolean.js";
import { define } from "./internal/define.js";
import { DsShadow } from "./internal/shadow.js";
import sheet from "./tooltip.css" with { type: "css" };

export type DsTooltipPlacement = "top" | "bottom";

const FOCUSABLE =
  "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
// Time to move the pointer from the trigger onto the tooltip.
const HIDE_DELAY = 100;
let count = 0;

/**
 * A short hint for a control, shown on hover and keyboard focus. The text stays
 * in the page, so the control's `aria-describedby` can point at it.
 *
 * @tagname ds-tooltip
 * @attr {boolean} open - Shows the tooltip. The element sets it as the user hovers and focuses.
 * @attr {"top"|"bottom"} [placement=top] - The preferred side; it flips when there is no room.
 * @slot - The control the hint is about.
 * @slot content - The hint: a short text, no links or controls.
 * @csspart tooltip - The floating panel.
 * @fires {CustomEvent<object>} ds-open - The user opened the tooltip.
 * @fires {CustomEvent<object>} ds-close - The user closed the tooltip.
 * @dsKind shadow
 * @dsWhen A control needs a few extra words that are not needed to use it.
 * @dsNotWhen The words are needed to finish the task, or hold a link; put them in the page.
 * @dsPairsWith ds-button, or any focusable control.
 * @dsAlso hint, help bubble, explain an icon, hover, more information
 * @dsKeyboard Shows on keyboard focus of the control; Escape hides it.
 * @dsExample
 * <ds-tooltip>
 *   <ds-button variant="secondary"><button type="button">Archive</button></ds-button>
 *   <span slot="content">Hidden from lists, not deleted</span>
 * </ds-tooltip>
 */
export class DsTooltip extends DsShadow {
  static override styles = sheet;
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
  };

  declare placement: DsTooltipPlacement;
  #open = false;
  #timer?: ReturnType<typeof setTimeout>;

  // Lit reflects this accessor; it only normalises what is set (`isOn`).
  get open(): boolean {
    return this.#open;
  }
  set open(value: boolean) {
    this.#open = isOn(value);
  }

  constructor() {
    super();
    this.open = false;
    this.placement = "top";
    this.addEventListener?.("pointerenter", (event) => {
      if (event.pointerType !== "touch") this.#set(true);
    });
    this.addEventListener?.("pointerleave", () => {
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => {
        // Focus from a click does not hold it open.
        if (!this.querySelector(":focus-visible")) this.#set(false);
      }, HIDE_DELAY);
    });
    this.addEventListener?.("focusin", (event) => {
      if ((event.target as Element).matches(":focus-visible")) this.#set(true);
    });
    this.addEventListener?.("focusout", () => this.#set(false));
  }

  override connectedCallback() {
    super.connectedCallback();
    // Moving an element closes its popover.
    if (this.hasUpdated) this.requestUpdate("open", this.open);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
    this.#listen(false);
  }

  // While it is open.
  #listen(open: boolean) {
    const change = open ? "addEventListener" : "removeEventListener";
    document[change]("keydown", this.#onKey as EventListener, true);
    // Capture: a scroll inside any container moves the control too.
    window[change]("scroll", this.#onScroll, true);
  }

  #onScroll = () =>
    this.#place(this.renderRoot.querySelector<HTMLElement>(".panel")!);

  #set(open: boolean) {
    clearTimeout(this.#timer);
    if (this.open === open) return;
    this.open = open;
    this.emit(open ? "ds-open" : "ds-close");
  }

  // Escape closes the tooltip wherever focus is, and nothing else with it.
  #onKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    this.#set(false);
  };

  // The control is described by the text. Ids the author wrote are kept.
  #wire = () => {
    const text = this.querySelector(':scope > [slot="content"]');
    const child = this.querySelector(":scope > :not([slot])");
    const control = child?.matches(FOCUSABLE)
      ? child
      : child?.querySelector(FOCUSABLE);
    if (!text || !control) return;
    text.id ||= `ds-tooltip-${++count}`;
    if (!text.hasAttribute("role")) text.setAttribute("role", "tooltip");
    const ids = control.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
    if (!ids.includes(text.id))
      control.setAttribute("aria-describedby", [...ids, text.id].join(" "));
  };

  #place(panel: HTMLElement) {
    const trigger = this.querySelector(":scope > :not([slot])") ?? this;
    const anchor = trigger.getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(panel).marginTop) || 0;
    const height = box.height + 2 * gap;
    const above = anchor.top - height;
    const below = anchor.bottom;
    const fits = (top: number) => top >= 0 && top + height <= innerHeight;
    let top = this.placement === "bottom" ? below : above;
    if (!fits(top)) top = top === above ? below : above;
    const centre = anchor.left + (anchor.width - box.width) / 2;
    const edge = document.documentElement.clientWidth - box.width;
    panel.style.top = `${top}px`;
    panel.style.left = `${Math.max(gap, Math.min(centre, edge - gap))}px`;
  }

  protected override firstUpdated() {
    // A server-rendered slot may not fire `slotchange`.
    this.#wire();
  }

  protected override updated(changed: PropertyValues) {
    if (!changed.has("open") && !changed.has("placement")) return;
    const panel = this.renderRoot.querySelector<HTMLElement>(".panel")!;
    panel.togglePopover(this.open);
    if (this.open) this.#place(panel);
    this.#listen(this.open);
  }

  override render() {
    return html`<slot @slotchange=${this.#wire}></slot>
      <div class="panel" part="tooltip" popover="manual">
        <slot name="content" @slotchange=${this.#wire}></slot>
      </div>`;
  }
}

define("ds-tooltip", DsTooltip);

declare global {
  interface HTMLElementTagNameMap {
    "ds-tooltip": DsTooltip;
  }
}
