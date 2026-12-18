import type { Metadata } from "next";
import NextLink from "next/link";
import { Button, Container, Heading, Link, Stack, Text } from "@puranderdua/ui";
import { githubUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About and privacy",
  description:
    "Who makes this site, how it is built and what it counts about your visit.",
};

const AboutPage = () => (
  <main id="main" tabIndex={-1} className="py-ds-section-sm">
    <Container size="md">
      <Stack gap="md">
        <Heading as="h1" variant="h1">
          About and privacy
        </Heading>
        <Text variant="lead">
          I design and build token-driven systems that carry one set of
          decisions from a JSON file to the buttons on this page.
        </Text>
        <div>
          <Button variant="secondary" asChild>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              Get in touch
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Button>
        </div>

        <Heading as="h2" variant="h2">
          One source of truth
        </Heading>
        <Text>
          Every colour, size and spacing value on this site starts as a design
          token. Primitives hold the raw palette, semantic tokens give those
          values roles, and a thin Tailwind layer turns the roles into classes.
          Components only ever see the roles.
        </Text>
        <Text>
          Changing the brand colour is a one-line edit. The build regenerates
          the CSS, the contrast checks run, and every component follows without
          being touched.
        </Text>

        <Heading as="h3" variant="h3">
          One package to consume
        </Heading>
        <Text>
          Every component on this site comes from a single npm package, pinned
          to an exact version. There are no copied sources to keep in sync.
          Browse them in the{" "}
          <Link asChild>
            <NextLink href="/components">component showcase</NextLink>
          </Link>
          , or find the source on{" "}
          <Link href={githubUrl} external>
            GitHub
          </Link>
          .
        </Text>

        <Heading as="h3" variant="h3">
          Accessible by default
        </Heading>
        <Text>
          Text colours meet WCAG AA contrast against their surfaces, the focus
          ring is a token rather than an afterthought, and the page reads
          cleanly at 320px wide and at 200% zoom.
        </Text>

        <Heading as="h2" variant="h2">
          What we count
        </Heading>
        <Text>
          We count how many times each page is opened, using Vercel Web
          Analytics. It sets no cookies and does not follow you from one site to
          another.
        </Text>
        <Text>
          We do not record anything about the designs you make. Your work stays
          in your browser, and the part of a web address that holds a shared
          design is removed before a page view is counted.
        </Text>
      </Stack>
    </Container>
  </main>
);

export default AboutPage;
