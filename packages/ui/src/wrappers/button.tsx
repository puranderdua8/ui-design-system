// Not exported until the port (M31): today's Button owns the name.
import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { ButtonElement, type ButtonElementProps } from "./generated/button";

export type ButtonProps = ComponentProps<"button"> &
  Pick<ButtonElementProps, "variant" | "size" | "loading"> & {
    /** Render the child element instead of a `<button>`, merging props onto it. */
    asChild?: boolean;
  };

export const Button = ({
  variant = "primary",
  size = "md",
  loading,
  asChild = false,
  type,
  ...props
}: ButtonProps) => {
  const Comp = asChild ? Slot : "button";
  return (
    <ButtonElement variant={variant} size={size} loading={loading}>
      <Comp
        // Default `type="button"` only on a real <button>; asChild may be a link.
        type={asChild ? type : (type ?? "button")}
        {...props}
        aria-busy={loading || props["aria-busy"]}
        data-slot="button"
        data-variant={variant}
        data-size={size}
      />
    </ButtonElement>
  );
};
