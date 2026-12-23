// JSX types for the elements' tags, until ui ships wrappers (S81). The
// attributes come from the elements' manifest.
import type { Attributes, HTMLAttributes, Ref } from "react";
import type { DsElementAttributes } from "@puranderdua/elements/attributes.js";

type Tags = {
  [Tag in keyof DsElementAttributes]: Attributes &
    HTMLAttributes<HTMLElement> & {
      ref?: Ref<HTMLElement>;
    } & DsElementAttributes[Tag];
};

declare module "react" {
  // React declares its JSX types in a namespace.
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends Tags {}
  }
}
