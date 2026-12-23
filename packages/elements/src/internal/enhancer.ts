// The server has no HTMLElement; the class must still import there.
const Base = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement;

// The base of an enhancer: it wraps real HTML that stays in the page. It has no
// shadow root and never adds or removes a node; it only sets attributes and
// listens. A subclass lists `observedAttributes` and applies them in `sync()`,
// which must be safe to run again and again.
export class DsEnhancer extends Base {
  static observedAttributes: string[] = [];
  #observer?: MutationObserver;

  connectedCallback() {
    // A property set before the element was defined would hide the accessor.
    const self = this as unknown as Record<string, unknown>;
    for (const name of (this.constructor as typeof DsEnhancer)
      .observedAttributes) {
      if (!Object.hasOwn(self, name)) continue;
      const value = self[name];
      delete self[name];
      self[name] = value;
    }
    // Content can arrive after the element does.
    this.#observer ??= new MutationObserver(() => this.sync());
    this.#observer.observe(this, { childList: true });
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
