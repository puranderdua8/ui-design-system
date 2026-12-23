import Link from "next/link";
import { Button, Field, Heading, Input, Stack } from "@puranderdua/ui";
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
      <Link href="/probe">Probe</Link>
    </Stack>
  </main>
);

export default Page;
