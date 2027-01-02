// Not exported until the port (M31): today's Input owns the name.
import type { ComponentProps } from "react";
import { InputElement, type InputElementProps } from "./generated/input";
export type InputProps = Omit<ComponentProps<"input">, "size"> &
  Pick<InputElementProps, "size">;

export const Input = ({ size = "md", ...props }: InputProps) => (
  <InputElement size={size}>
    <input {...props} data-slot="input" data-size={size} />
  </InputElement>
);
