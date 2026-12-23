// Today's React Stack, Text and Heading beside the style-only elements, for
// parity.spec.ts. Each `data-pair` holds the React one, then the element.
import { Heading, Stack, Text } from "@puranderdua/ui";

const variants = ["body", "lead", "caption", "label"] as const;
const headings = ["display", "h1", "h2", "h3"] as const;
const gaps = ["xs", "sm", "md", "lg", "xl"] as const;
const aligns = ["start", "center", "end", "stretch"] as const;

const Pairs = ({ scope }: { scope: string }) => (
  <>
    {variants.map((variant) => (
      <div key={variant} data-pair={`${scope} text ${variant}`}>
        <Text variant={variant}>Sample text</Text>
        <ds-text variant={variant}>
          <p>Sample text</p>
        </ds-text>
      </div>
    ))}
    {headings.map((variant) => (
      <div key={variant} data-pair={`${scope} heading ${variant}`}>
        <Heading as="h2" variant={variant}>
          Sample heading
        </Heading>
        <ds-text variant={variant}>
          <h2>Sample heading</h2>
        </ds-text>
      </div>
    ))}
    {gaps.map((gap) => (
      <div key={gap} data-pair={`${scope} stack gap ${gap}`}>
        <Stack gap={gap}>
          <span>One</span>
          <span>Two</span>
        </Stack>
        <ds-stack gap={gap}>
          <span>One</span>
          <span>Two</span>
        </ds-stack>
      </div>
    ))}
    {aligns.map((align) => (
      <div key={align} data-pair={`${scope} stack align ${align}`}>
        <Stack align={align}>
          <span>One</span>
        </Stack>
        <ds-stack align={align}>
          <span>One</span>
        </ds-stack>
      </div>
    ))}
  </>
);

const Page = () => (
  <main className="px-4 py-8">
    <Pairs scope="default" />
    <div data-ds-density="compact">
      <Pairs scope="compact" />
    </div>
    <div className="ds-tone-inverse">
      <Pairs scope="inverse" />
    </div>
  </main>
);

export default Page;
