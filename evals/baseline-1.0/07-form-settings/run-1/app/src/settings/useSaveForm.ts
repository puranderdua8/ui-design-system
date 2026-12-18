import { useState } from "react";

/** Draft state for one form, tracked against what was last saved. */
export const useSaveForm = <T extends object>(
  initial: T,
  save: (values: T) => Promise<void>,
) => {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  const dirty = (Object.keys(values) as (keyof T)[]).some((key) => values[key] !== saved[key]);

  const set = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setStatus((current) => (current === "saving" ? current : "idle"));
  };

  const submit = async () => {
    if (status === "saving") return;
    setStatus("saving");
    try {
      await save(values);
      setSaved(values);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  };

  let message = "";
  if (status === "saving") message = "Saving…";
  else if (status === "failed") message = "Could not save. Try again.";
  else if (dirty) message = "Unsaved changes";
  else if (status === "saved") message = "Changes saved";

  return { values, set, submit, message, saving: status === "saving", dirty };
};
