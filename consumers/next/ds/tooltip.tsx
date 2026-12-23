"use client";

import { createComponent, react, type EventName } from "./create";
import {
  cloneElement,
  useId,
  type ReactElement,
  type ComponentProps,
} from "react";
import { DsTooltip } from "@puranderdua/elements/tooltip.js";

const Element = createComponent({
  react,
  tagName: "ds-tooltip",
  elementClass: DsTooltip,
  events: {
    onOpen: "ds-open" as EventName<CustomEvent<object>>,
    onClose: "ds-close" as EventName<CustomEvent<object>>,
  },
});

type Props = Omit<ComponentProps<typeof Element>, "children" | "content"> & {
  content: string;
  children: ReactElement<{ "aria-describedby"?: string }>;
};

// The ids and ARIA the element would set, so the server's HTML has them (D-197).
export const Tooltip = ({ content, children, ...props }: Props) => {
  const id = useId();
  return (
    <Element {...props}>
      {cloneElement(children, { "aria-describedby": id })}
      <span slot="content" id={id} role="tooltip">
        {content}
      </span>
    </Element>
  );
};
