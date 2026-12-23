// JSX types for the elements' tags, until the package ships them (S81).
import type { Attributes, HTMLAttributes, Ref } from "react";
import type {
  DsButtonSize,
  DsButtonVariant,
  DsTooltipPlacement,
} from "@puranderdua/elements";

type Tag<T> = Attributes &
  HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> } & T;

declare module "react" {
  // React declares its JSX types in a namespace.
  namespace JSX {
    interface IntrinsicElements {
      "ds-button": Tag<{
        variant?: DsButtonVariant;
        size?: DsButtonSize;
        loading?: "";
      }>;
      "ds-tooltip": Tag<{ placement?: DsTooltipPlacement }>;
    }
  }
}
