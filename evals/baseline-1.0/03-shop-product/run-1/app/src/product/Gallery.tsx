import { Stack, ToggleGroup, ToggleGroupItem } from "@puranderdua/ui";
import { useState } from "react";

import { BackpackImage } from "./BackpackImage";
import { views, type Colour, type ViewId } from "./data";

export const Gallery = ({ colour }: { colour: Colour }) => {
  const [view, setView] = useState<ViewId>("front");
  const current = views.find((v) => v.id === view)!;

  return (
    <Stack gap="sm">
      <BackpackImage
        view={view}
        colour={colour}
        label={`Fernway Daypack in ${colour.name}, ${current.name.toLowerCase()} view`}
        className="aspect-square w-full rounded-ds-card"
      />
      <ToggleGroup
        type="single"
        value={view}
        // An empty value means the pressed item was clicked again: keep it.
        onValueChange={(next) => next && setView(next as ViewId)}
        aria-label="Product photos"
        className="grid w-full grid-cols-4 gap-2"
      >
        {views.map((v) => (
          <ToggleGroupItem key={v.id} value={v.id} aria-label={`${v.name} view`} className="h-auto p-1">
            <BackpackImage view={v.id} colour={colour} className="aspect-square w-full rounded-ds-control" />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Stack>
  );
};
