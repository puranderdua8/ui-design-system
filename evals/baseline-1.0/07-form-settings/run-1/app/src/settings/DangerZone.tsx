import { type FormEvent, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Stack,
  Text,
} from "@puranderdua/ui";

import { deleteAccount } from "./api";

const DANGER = "border-ds-danger-border bg-ds-danger-bg text-ds-danger-fg hover:bg-ds-danger-bg";

type DangerZoneProps = { email: string; onDeleted: () => void };

export const DangerZone = ({ email, onDeleted }: DangerZoneProps) => {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  const confirmed = typed.trim() === email;

  // The dialog stays open while the request runs, so a failure can be shown in it.
  const onOpenChange = (next: boolean) => {
    if (deleting) return;
    setOpen(next);
    setTyped("");
    setFailed(false);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!confirmed || deleting) return;
    setDeleting(true);
    setFailed(false);
    try {
      await deleteAccount();
      onDeleted();
    } catch {
      setFailed(true);
      setDeleting(false);
    }
  };

  return (
    <Card as="section" aria-labelledby="danger-title" className="border-ds-danger-border">
      <CardHeader>
        <CardTitle as="h2" id="danger-title">
          Danger zone
        </CardTitle>
        <CardDescription>
          Deleting your account removes your profile and preferences. This cannot be undone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AlertDialog open={open} onOpenChange={onOpenChange}>
          <AlertDialogTrigger asChild>
            <Button variant="secondary" className={DANGER}>
              Delete account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <form onSubmit={onSubmit}>
              <Stack gap="md">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes the account and its data. You cannot undo it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Field label={`Type ${email} to confirm`}>
                  <Input
                    autoComplete="off"
                    spellCheck={false}
                    value={typed}
                    onChange={(event) => setTyped(event.target.value)}
                  />
                </Field>
                {failed && (
                  <Text role="alert" variant="caption">
                    Could not delete the account. Try again.
                  </Text>
                )}
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                  <Button
                    type="submit"
                    variant="secondary"
                    className={DANGER}
                    disabled={!confirmed || deleting}
                  >
                    {deleting ? "Deleting…" : "Permanently delete"}
                  </Button>
                </AlertDialogFooter>
              </Stack>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};
