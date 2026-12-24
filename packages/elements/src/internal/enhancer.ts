import { DsStyle } from "./style.js";

// The base of an enhancer: it wraps real HTML that stays in the page. It has no
// shadow root and never adds or removes a node; it only sets attributes and
// listens. A subclass lists `observedAttributes` and applies them in `sync()`,
// which must be safe to run again and again.
export class DsEnhancer extends DsStyle {
  #observer?: MutationObserver;
  // What makes `sync()` run again. Content can arrive after the element does.
  protected observed: MutationObserverInit = { childList: true };

  override connectedCallback() {
    super.connectedCallback();
    this.#observer ??= new MutationObserver(() => this.sync());
    this.#observer.observe(this, this.observed);
    this.sync();
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.sync();
  }

  protected sync() {}
}
