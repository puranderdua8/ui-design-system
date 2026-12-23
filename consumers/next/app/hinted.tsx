"use client";

import { useState } from "react";
import { Button } from "@puranderdua/ui";
import { Tooltip } from "../ds/tooltip";

export const Hinted = () => {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Tooltip
        content="Hidden from lists, not deleted"
        onOpen={() => setOpened(true)}
      >
        <Button variant="secondary">Archive</Button>
      </Tooltip>
      <p role="status">{opened ? "Hint opened" : ""}</p>
    </>
  );
};
