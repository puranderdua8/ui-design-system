import { LitElement } from "lit";
import { emit } from "./emit.js";

// The base of a shadow element: private markup, content through slots.
export class DsShadow extends LitElement {
  protected emit(type: `ds-${string}`, detail = {}) {
    emit(this, type, detail);
  }
}
