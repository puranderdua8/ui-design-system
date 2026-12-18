import { Banner, Button, Cluster, Container, Grid, Heading, Link, Section, Stack, Text } from "@puranderdua/ui";

import { BookingForm } from "./BookingForm";
import { restaurant } from "./content";
import { Menu } from "./Menu";

export const App = () => (
  <>
    <header className="absolute inset-x-0 top-0 ds-layer-sticky">
      <Container size="lg">
        <Cluster justify="between" align="center" className="py-5">
          <Link href="#top" variant="standalone" className="font-ds-heading text-2xl italic">
            {restaurant.name}
          </Link>
          <nav aria-label="Main">
            <Cluster gap="lg">
              <Link href="#menu" variant="standalone">
                Menu
              </Link>
              <Link href="#book" variant="standalone">
                Book
              </Link>
              <Link href="#visit" variant="standalone">
                Visit
              </Link>
            </Cluster>
          </nav>
        </Cluster>
      </Container>
    </header>

    <main id="top">
      <Banner height="screen" className="vesper-glow text-center">
        <Stack gap="lg" align="center">
          <Text className="vesper-eyebrow">Evenings only · Tuesday to Saturday</Text>
          <Heading variant="display" className="italic">
            {restaurant.name}
          </Heading>
          <Text variant="lead" className="max-w-md text-ds-text-muted">
            We light the fire at dusk. Supper by candlelight, a short menu and a good cellar.
          </Text>
          <Cluster justify="center">
            <Button asChild>
              <a href="#book">Book a table</a>
            </Button>
            <Button asChild variant="secondary">
              <a href="#menu">See the menu</a>
            </Button>
          </Cluster>
        </Stack>
      </Banner>

      <Section tone="brand" contentWidth="md">
        <Text className="text-center font-ds-heading text-3xl italic leading-snug text-inherit">
          Come after the day is done. Stay until the candles are low.
        </Text>
      </Section>

      <Section id="menu" contentWidth="lg" aria-labelledby="menu-title">
        <Stack gap="sm" align="center" className="mb-8 text-center">
          <Text className="vesper-eyebrow">Winter</Text>
          <Heading as="h2" id="menu-title">
            The menu
          </Heading>
        </Stack>
        <Menu />
        <Text variant="caption" className="mt-12 text-center">
          Please tell us about allergies. A discretionary 12.5% service charge is added to the bill.
        </Text>
      </Section>

      <Section id="book" tone="subtle" contentWidth="md" aria-labelledby="book-title">
        <Stack gap="sm" align="center" className="mb-8 text-center">
          <Text className="vesper-eyebrow">Reservations</Text>
          <Heading as="h2" id="book-title">
            Book a table
          </Heading>
        </Stack>
        <BookingForm />
      </Section>
    </main>

    <Section as="footer" id="visit" tone="inverse" contentWidth="lg">
      <Grid minItemWidth="sm" gap="xl" className="text-center">
        <div>
          <Heading as="h2" variant="h3">
            Hours
          </Heading>
          <Text>
            Tuesday to Saturday
            <br />6 pm until late
          </Text>
          <Text>Closed Sunday and Monday</Text>
        </div>
        <div>
          <Heading as="h2" variant="h3">
            Find us
          </Heading>
          <address className="not-italic">
            <Text>
              {restaurant.address[0]}
              <br />
              {restaurant.address[1]}
            </Text>
          </address>
        </div>
        <div>
          <Heading as="h2" variant="h3">
            Contact
          </Heading>
          <Text>
            <Link href={`tel:${restaurant.phone.replaceAll(" ", "")}`}>{restaurant.phone}</Link>
          </Text>
          <Text>
            <Link href={`mailto:${restaurant.email}`}>{restaurant.email}</Link>
          </Text>
        </div>
      </Grid>
    </Section>
  </>
);
