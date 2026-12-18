import {
  Button,
  Card,
  CardContent,
  Field,
  Fieldset,
  Grid,
  Heading,
  Input,
  RadioCard,
  RadioGroup,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Stack,
  Text,
} from "@puranderdua/ui";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { closedDays, maxParty, restaurant, sittings } from "./content";

type Booking = { date: string; time: string; guests: string; name: string; email: string; notes: string };
type Errors = Partial<Record<keyof Booking, string>>;

const empty: Booking = { date: "", time: "", guests: "2", name: "", email: "", notes: "" };

/** Local calendar date as yyyy-mm-dd (toISOString would give the UTC date). */
const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const longDate = (iso: string) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const validate = (b: Booking): Errors => {
  const errors: Errors = {};
  const now = new Date();
  if (!b.date) errors.date = "Choose a date.";
  else if (b.date < isoDate(now)) errors.date = "That date has passed.";
  else if (closedDays.includes(new Date(`${b.date}T00:00`).getDay()))
    errors.date = "We are closed on Sundays and Mondays.";
  if (!b.time) errors.time = "Choose a time.";
  else if (!errors.date && new Date(`${b.date}T${b.time}`) <= now)
    errors.time = "That time has passed. Choose a later one.";
  if (!b.name.trim()) errors.name = "Tell us your name.";
  if (!/^\S+@\S+\.\S+$/.test(b.email.trim())) errors.email = "Enter an email address we can reply to.";
  return errors;
};

const mailto = (b: Booking) => {
  const body = [
    `Date: ${longDate(b.date)} (${b.date})`,
    `Time: ${b.time}`,
    `Guests: ${b.guests}`,
    `Name: ${b.name.trim()}`,
    `Email: ${b.email.trim()}`,
    b.notes.trim() && `Notes: ${b.notes.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
  const subject = `Table for ${b.guests}, ${b.date} at ${b.time}`;
  return `mailto:${restaurant.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const BookingForm = () => {
  const [booking, setBooking] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ready) summary.current?.focus();
  }, [ready]);

  const set = (key: keyof Booking) => (value: string) => {
    setBooking((b) => ({ ...b, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(booking);
    setErrors(found);
    const first = (["date", "time", "name", "email"] as const).find((key) => found[key]);
    if (!first) return setReady(true);
    const id = first === "time" ? `time-${sittings[0]}` : first;
    form.current?.querySelector<HTMLElement>(`[id="${id}"]`)?.focus();
  };

  if (ready)
    return (
      <Card variant="accent">
        <CardContent>
          <Stack gap="lg" align="center" className="py-8 text-center">
            <div ref={summary} tabIndex={-1} className="ds-focus-ring">
              <Heading as="h3" variant="h2">
                One step left
              </Heading>
              <Text variant="lead">
                Table for {booking.guests} on {longDate(booking.date)} at {booking.time}.
              </Text>
              <Text className="text-ds-text-muted">
                Your table is not booked yet. Send us the request and we will reply to confirm it.
              </Text>
            </div>
            <Button asChild>
              <a href={mailto(booking)}>Send request by email</a>
            </Button>
            <Text variant="caption">No email app? Call {restaurant.phone}.</Text>
            <Button variant="secondary" size="sm" onClick={() => setReady(false)}>
              Change details
            </Button>
          </Stack>
        </CardContent>
      </Card>
    );

  return (
    <Card variant="raised">
      <CardContent>
        <form ref={form} onSubmit={submit} noValidate>
          <Stack gap="lg" className="py-4">
            <Grid minItemWidth="sm">
              <Field id="date" label="Date" description="Tuesday to Saturday." error={errors.date} required>
                <Input
                  type="date"
                  min={isoDate(new Date())}
                  value={booking.date}
                  onChange={(e) => set("date")(e.target.value)}
                />
              </Field>
              <Field id="guests" label="Guests" description={`More than ${maxParty}? Please call us.`}>
                <Select value={booking.guests} onValueChange={set("guests")}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: maxParty }, (_, i) => String(i + 1)).map((n) => (
                      <SelectItem key={n} value={n}>
                        {n === "1" ? "1 guest" : `${n} guests`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </Grid>
            <Fieldset legend="Time" error={errors.time} required>
              <RadioGroup
                value={booking.time}
                onValueChange={set("time")}
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                {sittings.map((time) => (
                  <RadioCard key={time} id={`time-${time}`} value={time} label={time} />
                ))}
              </RadioGroup>
            </Fieldset>
            <Grid minItemWidth="sm">
              <Field id="name" label="Name" error={errors.name} required>
                <Input autoComplete="name" value={booking.name} onChange={(e) => set("name")(e.target.value)} />
              </Field>
              <Field id="email" label="Email" error={errors.email} required>
                <Input
                  type="email"
                  autoComplete="email"
                  value={booking.email}
                  onChange={(e) => set("email")(e.target.value)}
                />
              </Field>
            </Grid>
            <Field id="notes" label="Allergies or occasion" description="Optional.">
              <Input value={booking.notes} onChange={(e) => set("notes")(e.target.value)} />
            </Field>
            <Button type="submit">Request a table</Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
};
