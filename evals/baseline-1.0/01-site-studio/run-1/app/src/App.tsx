import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Cluster,
  Container,
  Grid,
  Heading,
  Link,
  Section,
  Split,
  Stack,
  Text,
} from "@puranderdua/ui";

import { classes, hours, studio, wares } from "./content";
import { Pot } from "./Pot";

const nav = [
  ["#make", "What we make"],
  ["#classes", "Classes"],
  ["#visit", "Opening hours"],
  ["#contact", "Contact"],
];

const bookingHref = (name: string) =>
  `mailto:${studio.email}?subject=${encodeURIComponent(`Booking: ${name}`)}`;

export const App = () => (
  <>
    <a href="#main" className="sr-only ds-focus-ring ds-layer-skip-link focus:not-sr-only focus:absolute focus:p-3">
      Skip to content
    </a>

    <header>
      <Container size="lg">
        <Cluster justify="between" align="center" gap="md" className="py-4">
          <Text as="span" variant="lead">{studio.name}</Text>
          <nav aria-label="Main">
            <Cluster as="ul" gap="md">
              {nav.map(([href, label]) => (
                <li key={href}>
                  <Link variant="standalone" href={href}>{label}</Link>
                </li>
              ))}
            </Cluster>
          </nav>
        </Cluster>
      </Container>
    </header>

    <main id="main">
      <Section tone="subtle" contentWidth="lg">
        <Split ratio="2:1" gap="lg">
          <Stack gap="lg" align="start">
            <Heading variant="display" as="h1">Pots made by hand, for using every day</Heading>
            <Text variant="lead">{studio.tagline}</Text>
            <Cluster gap="md">
              <Button asChild><a href="#classes">See our classes</a></Button>
              <Button asChild variant="secondary"><a href="#visit">Visit the studio</a></Button>
            </Cluster>
          </Stack>
          <Pot shape="vase" className="mx-auto w-full max-w-xs text-ds-accent" />
        </Split>
      </Section>

      <Section id="make" contentWidth="lg" aria-labelledby="make-title">
        <Stack gap="lg">
          <Heading variant="h2" id="make-title">What we make</Heading>
          <Text>Everything is made in small batches in the studio. Come in to see what is on the shelves, or ask us about a commission.</Text>
          <Grid as="ul" minItemWidth="sm" gap="lg">
            {wares.map((ware) => (
              <Card as="li" key={ware.name}>
                <Pot shape={ware.shape} className="mx-auto w-40 pt-4 text-ds-accent" />
                <CardHeader>
                  <CardTitle as="h3">{ware.name}</CardTitle>
                  <CardDescription>{ware.text}</CardDescription>
                </CardHeader>
                <CardFooter><Text variant="label" as="span">{ware.price}</Text></CardFooter>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Section>

      <Section id="classes" tone="subtle" contentWidth="lg" aria-labelledby="classes-title">
        <Stack gap="lg">
          <Heading variant="h2" id="classes-title">Classes</Heading>
          <Text>Small groups of up to six. Clay, tools, glazes and firing are included; finished pieces are ready to collect about four weeks later.</Text>
          <Grid as="ul" minItemWidth="sm" gap="lg">
            {classes.map((course) => (
              <Card as="li" key={course.name} variant="raised" className="flex flex-col">
                <CardHeader>
                  <CardTitle as="h3">{course.name}</CardTitle>
                  <CardDescription>{course.length} · {course.price}</CardDescription>
                </CardHeader>
                <CardContent className="grow"><Text>{course.text}</Text></CardContent>
                <CardFooter>
                  <Button asChild size="sm">
                    <a href={bookingHref(course.name)} aria-label={`Email to book: ${course.name}`}>Email to book</a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Section>

      <Section contentWidth="lg">
        <Split gap="lg">
          <section id="visit" aria-labelledby="visit-title">
            <Stack gap="md">
              <Heading variant="h2" id="visit-title">Opening hours</Heading>
              <table className="w-full text-left">
                <caption className="sr-only">Studio opening hours by day</caption>
                <tbody>
                  {hours.map(({ day, time }) => (
                    <tr key={day} className="border-b border-ds-accent-border">
                      <th scope="row" className="py-2"><Text as="span" variant="label">{day}</Text></th>
                      <td className="py-2 text-right"><Text as="span">{time}</Text></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Stack>
          </section>

          <section id="contact" aria-labelledby="contact-title">
            <Stack gap="md" align="start">
              <Heading variant="h2" id="contact-title">Get in touch</Heading>
              <Text>Questions about classes, commissions or gift vouchers? Email or ring us, or drop in during opening hours.</Text>
              <Text>Email: <Link href={`mailto:${studio.email}`}>{studio.email}</Link></Text>
              <Text>Phone: <Link href={studio.phoneHref}>{studio.phone}</Link></Text>
              <address className="not-italic">
                {studio.address.map((line) => <Text key={line}>{line}</Text>)}
              </address>
            </Stack>
          </section>
        </Split>
      </Section>
    </main>

    <footer>
      <Section tone="inverse" contentWidth="lg">
        <Text variant="caption">© {new Date().getFullYear()} {studio.name}</Text>
      </Section>
    </footer>
  </>
);
