"use client";

import { useState } from "react";
import { Button } from "@puranderdua/ui";
import { Probe } from "../ds/probe";

export const Letters = () => {
  const [items, setItems] = useState(["Alpha", "Beta"]);
  const [picked, setPicked] = useState("");
  return (
    <>
      <Probe
        label="Letters"
        items={items}
        onPick={(event) => setPicked(event.detail.item)}
      />
      <Button onClick={() => setItems(["Alpha", "Beta", "Gamma"])}>
        Add a letter
      </Button>
      <p role="status">{picked && `Picked ${picked}`}</p>
    </>
  );
};
