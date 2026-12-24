"use client";

import {
  cloneElement,
  useId,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { TooltipElement } from "./generated/tooltip";

export type TooltipProps = Omit<
  ComponentProps<typeof TooltipElement>,
  "children" | "content"
> & {
  /** The hint: a short text, no links or controls. */
  content: ReactNode;
  /** The control the hint is about. It must pass `aria-describedby` on. */
  children: ReactElement<{ "aria-describedby"?: string }>;
};

// The ids and ARIA the element would set, so the server's HTML has them (D-197).
export const Tooltip = ({ content, children, ...props }: TooltipProps) => {
  const id = useId();
  const describedBy = children.props["aria-describedby"];
  return (
    <TooltipElement {...props}>
      {cloneElement(children, {
        "aria-describedby": describedBy ? `${describedBy} ${id}` : id,
      })}
      <span slot="content" id={id} role="tooltip">
        {content}
      </span>
    </TooltipElement>
  );
};
