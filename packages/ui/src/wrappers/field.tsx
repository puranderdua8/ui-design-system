// Not exported until the port (M31): today's Field owns the name. It writes the
// ids and ARIA `ds-field` would set, so the server's HTML has them (D-197).
import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { FieldElement, type FieldElementProps } from "./generated/field";

type ControlProps = {
  id?: string | undefined;
  required?: boolean | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?:
    boolean | "true" | "false" | "grammar" | "spelling" | undefined;
};

export type FieldProps = Omit<FieldElementProps, "children"> & {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** One control: an input, select or textarea, or a wrapper that renders one. */
  children: ReactElement<ControlProps>;
};

const shown = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== "";

export const Field = ({
  label,
  description,
  error,
  required,
  children,
  ...props
}: FieldProps) => {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const describedBy = [
    shown(description) && descriptionId,
    shown(error) && errorId,
    children.props["aria-describedby"],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <FieldElement {...props}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        required: required || children.props.required,
        "aria-describedby": describedBy || undefined,
        "aria-invalid": shown(error) || children.props["aria-invalid"],
      })}
      {shown(description) && (
        <p slot="description" id={descriptionId}>
          {description}
        </p>
      )}
      {/* Always there, so a message that arrives later is announced. */}
      <p slot="error" id={errorId} role="alert">
        {error}
      </p>
    </FieldElement>
  );
};
