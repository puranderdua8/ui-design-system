// Form data and rules. No React in here, so the rules can be checked on their own.

export const PLANS = [
  { id: "offpeak", name: "Off-peak", monthly: 25, description: "Weekdays 10am to 4pm" },
  { id: "standard", name: "Standard", monthly: 40, description: "Any time, one club" },
  { id: "premium", name: "Premium", monthly: 60, description: "All clubs and classes" },
] as const;

export const CLUBS = ["City Centre", "Riverside", "North Park"];

export const MIN_AGE = 16;
export const MAX_START_DAYS = 90;

export const EMPTY_VALUES = {
  fullName: "",
  email: "",
  phone: "",
  dob: "",
  plan: "",
  billing: "monthly",
  club: "",
  startDate: "",
  emergencyName: "",
  emergencyPhone: "",
  hasCondition: "",
  conditionDetails: "",
  terms: false,
};

export type Values = typeof EMPTY_VALUES;
export type FieldName = keyof Values;
export type Errors = Partial<Record<FieldName, string>>;

/** The fields on each step, in the order they appear on screen. */
export const STEPS: { title: string; fields: FieldName[] }[] = [
  { title: "Your details", fields: ["fullName", "email", "phone", "dob"] },
  { title: "Membership", fields: ["plan", "billing", "club", "startDate"] },
  {
    title: "Health and safety",
    fields: ["emergencyName", "emergencyPhone", "hasCondition", "conditionDetails"],
  },
  { title: "Review and confirm", fields: ["terms"] },
];

export const toISODate = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const nameError = (value: string, whose: string) => {
  const name = value.trim();
  if (!name) return `Enter ${whose} full name`;
  if (/\d/.test(name)) return "Names cannot contain numbers";
  if ((name.match(/\p{L}/gu)?.length ?? 0) < 2) return "Enter at least 2 letters";
};

const digits = (value: string) => value.replace(/\D/g, "");

const phoneError = (value: string, whose: string) => {
  if (!value.trim()) return `Enter ${whose} phone number`;
  if (!/^\+?[\d\s().-]+$/.test(value.trim()))
    return "Use only numbers, spaces, brackets, dashes and a leading +";
  const count = digits(value).length;
  if (count < 7 || count > 15) return "Enter a phone number with 7 to 15 digits";
};

const emailError = (value: string) => {
  const email = value.trim();
  if (!email) return "Enter your email address";
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email))
    return "Enter an email address like name@example.com";
};

/** Dates are "YYYY-MM-DD" strings, which sort in date order. */
const dobError = (dob: string, today: Date) => {
  if (!dob) return "Enter your full date of birth";
  if (dob < "1900-01-01" || dob > toISODate(today)) return "Check the year of your date of birth";
  const latest = `${today.getFullYear() - MIN_AGE}${toISODate(today).slice(4)}`;
  if (dob > latest) return `You must be at least ${MIN_AGE} to join`;
};

const startDateError = (value: string, today: Date) => {
  if (!value) return "Choose the date you want to start";
  if (value < toISODate(today)) return "Start date cannot be in the past";
  if (value > toISODate(addDays(today, MAX_START_DAYS)))
    return `Start date must be within the next ${MAX_START_DAYS} days`;
};

export const validate = (values: Values, today = new Date()): Errors => {
  const samePhone =
    digits(values.emergencyPhone) !== "" && digits(values.emergencyPhone) === digits(values.phone);

  const all: Errors = {
    fullName: nameError(values.fullName, "your"),
    email: emailError(values.email),
    phone: phoneError(values.phone, "your"),
    dob: dobError(values.dob, today),
    plan: values.plan ? undefined : "Choose a membership plan",
    billing: values.billing ? undefined : "Choose how often to pay",
    club: values.club ? undefined : "Choose your home club",
    startDate: startDateError(values.startDate, today),
    emergencyName: nameError(values.emergencyName, "your emergency contact’s"),
    emergencyPhone:
      phoneError(values.emergencyPhone, "your emergency contact’s") ??
      (samePhone ? "Use a different number from your own" : undefined),
    hasCondition: values.hasCondition ? undefined : "Answer yes or no",
    conditionDetails:
      values.hasCondition === "yes" && !values.conditionDetails.trim()
        ? "Briefly describe your condition"
        : undefined,
    terms: values.terms ? undefined : "Accept the membership terms to join",
  };

  return Object.fromEntries(Object.entries(all).filter(([, message]) => message)) as Errors;
};
