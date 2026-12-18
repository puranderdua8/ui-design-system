import {
  Button,
  Card,
  CardContent,
  Checkbox,
  Cluster,
  Field,
  Fieldset,
  Grid,
  Heading,
  Input,
  Label,
  Link,
  RadioCard,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Stack,
  Text,
} from "@puranderdua/ui";
import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";

import {
  addDays,
  CLUBS,
  EMPTY_VALUES,
  MAX_START_DAYS,
  MIN_AGE,
  PLANS,
  STEPS,
  toISODate,
  validate,
  type FieldName,
  type Values,
} from "./validation";

const REVIEW_STEP = STEPS.length - 1;

/** Where to move keyboard focus after the next render. */
type FocusRequest = { to: "heading" | "summary" };

const price = (planId: string, billing: string) => {
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan) return "";
  // Annual billing is 10 months' price for 12 months.
  return billing === "annual" ? `£${plan.monthly * 10} a year` : `£${plan.monthly} a month`;
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { dateStyle: "long" });

/** Focuses a field's control. For a radio group, its selected (or first) option. */
const focusField = (name: FieldName) => {
  const element = document.getElementById(name);
  const radio =
    element?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]') ??
    element?.querySelector<HTMLElement>('[role="radio"]');
  (radio ?? element)?.focus();
};

// Keeps focus in the input while a button is pressed, so an error appearing on
// blur cannot move the button away before the click lands.
const keepFocus = (event: { preventDefault: () => void }) => event.preventDefault();

// RadioGroupItem does not take its id from a Field, so wire the label here.
const RadioOption = ({ value, label }: { value: string; label: string }) => {
  const id = useId();
  return (
    <Cluster gap="sm" align="center">
      <RadioGroupItem id={id} value={value} />
      <Label htmlFor={id}>{label}</Label>
    </Cluster>
  );
};

export const SignUpForm = () => {
  const [values, setValues] = useState<Values>(EMPTY_VALUES);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState<ReadonlySet<FieldName>>(new Set());
  const [showSummary, setShowSummary] = useState(false);
  const [returnToReview, setReturnToReview] = useState(false);
  const [done, setDone] = useState(false);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusRequest?.to === "heading") headingRef.current?.focus();
    if (focusRequest?.to === "summary") summaryRef.current?.focus();
  }, [focusRequest]);

  const today = new Date();
  const errors = validate(values, today);
  const { title, fields } = STEPS[step]!;
  const summary = fields.filter((name) => shown.has(name) && errors[name]);
  const errorFor = (name: FieldName) => (shown.has(name) ? errors[name] : undefined);

  const set = <K extends FieldName>(name: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [name]: value }));

  const goTo = (next: number) => {
    setStep(next);
    setShowSummary(false);
    setFocusRequest({ to: "heading" });
  };

  /** Shows every error on a step and moves focus to the list of them. */
  const reject = (index: number) => {
    setStep(index);
    setShown((current) => new Set([...current, ...STEPS[index]!.fields]));
    setShowSummary(true);
    setFocusRequest({ to: "summary" });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (fields.some((name) => errors[name])) return reject(step);

    if (step < REVIEW_STEP) {
      goTo(returnToReview ? REVIEW_STEP : step + 1);
      setReturnToReview(false);
      return;
    }

    // Check everything again: a start date can expire while the page is open.
    const failed = STEPS.findIndex((s) => s.fields.some((name) => errors[name]));
    if (failed !== -1) return reject(failed);

    // There is no server yet. Send `values` from here.
    setDone(true);
    setFocusRequest({ to: "heading" });
  };

  const input = (name: Exclude<FieldName, "terms">) => ({
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) => set(name, event.target.value),
    // Check a field when the user leaves it, but don't flag one they skipped past.
    onBlur: () => {
      if (values[name]) setShown((current) => new Set([...current, name]));
    },
  });

  const textField = (
    name: Exclude<FieldName, "terms">,
    label: string,
    props: ComponentProps<typeof Input> = {},
    description?: string,
  ) => (
    <Field id={name} label={label} description={description} error={errorFor(name)} required>
      <Input {...input(name)} {...props} />
    </Field>
  );

  if (done) {
    return (
      <Card variant="raised">
        <CardContent>
          <Stack gap="md">
            <Heading as="h2" variant="h2" ref={headingRef} tabIndex={-1} className="ds-focus-ring">
              Thanks, {values.fullName.trim()}
            </Heading>
            <Text>
              Your {PLANS.find((p) => p.id === values.plan)?.name} membership at {values.club} is set
              to start on {formatDate(values.startDate)}.
            </Text>
            <Text variant="caption">This is a demo, so your details have not been sent anywhere.</Text>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  const review: { step: number; rows: [string, string][] }[] = [
    {
      step: 0,
      rows: [
        ["Name", values.fullName],
        ["Email", values.email],
        ["Phone", values.phone],
        ["Date of birth", values.dob && formatDate(values.dob)],
      ],
    },
    {
      step: 1,
      rows: [
        ["Plan", PLANS.find((p) => p.id === values.plan)?.name ?? ""],
        ["Price", price(values.plan, values.billing)],
        ["Home club", values.club],
        ["Start date", values.startDate && formatDate(values.startDate)],
      ],
    },
    {
      step: 2,
      rows: [
        ["Emergency contact", `${values.emergencyName}, ${values.emergencyPhone}`],
        ["Medical condition", values.hasCondition === "yes" ? values.conditionDetails : "None"],
      ],
    },
  ];

  return (
    <Stack gap="lg">
      <nav aria-label="Sign-up progress">
        <Cluster as="ol" gap="md">
          {STEPS.map((s, index) => (
            <li key={s.title} aria-current={index === step ? "step" : undefined}>
              <Text
                as="span"
                variant="caption"
                className={index === step ? "font-bold text-ds-text underline" : undefined}
              >
                {index + 1}. {s.title}
              </Text>
            </li>
          ))}
        </Cluster>
      </nav>

      <Card variant="raised">
        <CardContent>
          <form noValidate onSubmit={handleSubmit} aria-labelledby="step-heading">
            <Stack gap="lg">
              <Stack gap="xs">
                <Heading
                  as="h2"
                  variant="h2"
                  id="step-heading"
                  ref={headingRef}
                  tabIndex={-1}
                  className="ds-focus-ring"
                >
                  {title}
                </Heading>
                <Text variant="caption">
                  Step {step + 1} of {STEPS.length}. Fields marked * are required.
                </Text>
              </Stack>

              {showSummary && summary.length > 0 && (
                <div
                  ref={summaryRef}
                  tabIndex={-1}
                  aria-labelledby="summary-title"
                  role="group"
                  className="ds-focus-ring ds-border rounded-ds-control border-2 border-ds-danger-border p-4"
                >
                  <Stack gap="xs">
                    <Heading as="h3" variant="h3" id="summary-title" className="text-ds-danger-fg">
                      {summary.length === 1
                        ? "Fix 1 problem to continue"
                        : `Fix ${summary.length} problems to continue`}
                    </Heading>
                    <Stack as="ul" gap="xs">
                      {summary.map((name) => (
                        <li key={name}>
                          <Link
                            href={`#${name}`}
                            onClick={(event) => {
                              event.preventDefault();
                              focusField(name);
                            }}
                          >
                            {errors[name]}
                          </Link>
                        </li>
                      ))}
                    </Stack>
                  </Stack>
                </div>
              )}

              {step === 0 && (
                <Stack gap="md">
                  {textField("fullName", "Full name", { autoComplete: "name" })}
                  {textField("email", "Email address", { type: "email", autoComplete: "email" })}
                  {textField("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
                  {textField(
                    "dob",
                    "Date of birth",
                    { type: "date", autoComplete: "bday", max: toISODate(today) },
                    `You must be at least ${MIN_AGE} to join.`,
                  )}
                </Stack>
              )}

              {step === 1 && (
                <Stack gap="md">
                  <Fieldset id="plan" legend="Membership plan" error={errorFor("plan")} required>
                    <RadioGroup value={values.plan} onValueChange={(v) => set("plan", v)}>
                      <Grid minItemWidth="sm" gap="sm">
                        {PLANS.map((plan) => (
                          <RadioCard
                            key={plan.id}
                            value={plan.id}
                            label={`${plan.name}, £${plan.monthly}/month`}
                            description={plan.description}
                          />
                        ))}
                      </Grid>
                    </RadioGroup>
                  </Fieldset>

                  <Fieldset id="billing" legend="Payment frequency" error={errorFor("billing")} required>
                    <RadioGroup value={values.billing} onValueChange={(v) => set("billing", v)}>
                      <RadioOption value="monthly" label="Monthly" />
                      <RadioOption value="annual" label="Annual (2 months free)" />
                    </RadioGroup>
                  </Fieldset>

                  <Field id="club" label="Home club" error={errorFor("club")} required>
                    <Select
                      value={values.club}
                      // Radix can report "" when the Select remounts inside a form.
                      onValueChange={(v) => v && set("club", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a club" />
                      </SelectTrigger>
                      <SelectContent>
                        {CLUBS.map((club) => (
                          <SelectItem key={club} value={club}>
                            {club}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  {textField(
                    "startDate",
                    "Start date",
                    {
                      type: "date",
                      min: toISODate(today),
                      max: toISODate(addDays(today, MAX_START_DAYS)),
                    },
                    `Any day in the next ${MAX_START_DAYS} days.`,
                  )}
                </Stack>
              )}

              {step === 2 && (
                <Stack gap="md">
                  {textField("emergencyName", "Emergency contact’s full name", { autoComplete: "off" })}
                  {textField("emergencyPhone", "Emergency contact’s phone number", {
                    type: "tel",
                    autoComplete: "off",
                  })}
                  <Fieldset
                    id="hasCondition"
                    legend="Do you have a medical condition our staff should know about?"
                    error={errorFor("hasCondition")}
                    required
                  >
                    <RadioGroup
                      value={values.hasCondition}
                      onValueChange={(v) => set("hasCondition", v)}
                    >
                      <RadioOption value="no" label="No" />
                      <RadioOption value="yes" label="Yes" />
                    </RadioGroup>
                  </Fieldset>
                  {values.hasCondition === "yes" &&
                    textField("conditionDetails", "Describe your condition", { maxLength: 200 })}
                </Stack>
              )}

              {step === REVIEW_STEP && (
                <Stack gap="lg">
                  {review.map((section) => (
                    <Stack key={section.step} gap="xs">
                      <Cluster justify="between" align="center">
                        <Heading as="h3" variant="h3">
                          {STEPS[section.step]!.title}
                        </Heading>
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Edit ${STEPS[section.step]!.title.toLowerCase()}`}
                          onClick={() => {
                            setReturnToReview(true);
                            goTo(section.step);
                          }}
                        >
                          Edit
                        </Button>
                      </Cluster>
                      <dl>
                        {section.rows.map(([term, detail]) => (
                          <div key={term} className="flex flex-wrap gap-x-2">
                            <dt className="font-bold">{term}:</dt>
                            <dd className="min-w-0 break-words">{detail}</dd>
                          </div>
                        ))}
                      </dl>
                    </Stack>
                  ))}
                  <Field
                    id="terms"
                    layout="inline"
                    label="I accept the membership terms and club rules"
                    error={errorFor("terms")}
                    required
                  >
                    <Checkbox
                      checked={values.terms}
                      onCheckedChange={(checked) => set("terms", checked === true)}
                    />
                  </Field>
                </Stack>
              )}

              <Cluster gap="sm" justify="between">
                {step > 0 ? (
                  <Button
                    variant="secondary"
                    onMouseDown={keepFocus}
                    onClick={() => goTo(step - 1)}
                  >
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" onMouseDown={keepFocus}>
                  {step === REVIEW_STEP
                    ? "Join now"
                    : returnToReview
                      ? "Save and return to review"
                      : "Continue"}
                </Button>
              </Cluster>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Stack>
  );
};
