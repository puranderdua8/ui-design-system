import { Button, CardFooter, Text } from "@puranderdua/ui";

type SaveFooterProps = {
  label: string;
  message: string;
  saving: boolean;
  dirty: boolean;
};

export const SaveFooter = ({ label, message, saving, dirty }: SaveFooterProps) => (
  <CardFooter className="flex flex-wrap items-center justify-end gap-3">
    <Text as="span" variant="caption" role="status">
      {message}
    </Text>
    <Button type="submit" disabled={saving || !dirty}>
      {label}
    </Button>
  </CardFooter>
);
