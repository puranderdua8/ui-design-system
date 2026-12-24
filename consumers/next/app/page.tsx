import Link from "next/link";
import { Badge, Button, Field, Heading, Input, Stack } from "@puranderdua/ui";
import { Hinted } from "./hinted";

// A Server Component: the client boundary is inside the packages and `Hinted`.
const Page = () => (
  <main className="px-4 py-16">
    <Stack className="items-start">
      <Heading as="h1">Consumer app</Heading>
      <form>
        <Stack className="items-start">
          <Field label="Name">
            <Input name="name" />
          </Field>
          <Button type="submit">Save</Button>
          <Button type="reset" variant="secondary">
            Reset
          </Button>
        </Stack>
      </form>
      <Hinted />
      <ds-stack gap="sm">
        <ds-text variant="h2">
          <h2>Orders</h2>
        </ds-text>
        <ds-text>
          <p>The latest order of each customer.</p>
        </ds-text>
        <ds-text variant="caption">Updated daily</ds-text>
        <div>
          <ds-badge>Draft</ds-badge> <ds-badge variant="success">Paid</ds-badge>{" "}
          <ds-badge variant="danger">Failed</ds-badge>{" "}
          <Badge variant="info" className="px-4">
            Sent
          </Badge>
        </div>
      </ds-stack>
      <Link href="/probe">Probe</Link>
    </Stack>
  </main>
);

export default Page;
