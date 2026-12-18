export const STATUSES = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting on customer",
  resolved: "Resolved",
} as const;

/** Ordered from most to least urgent. */
export const PRIORITIES = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low",
} as const;

export type Status = keyof typeof STATUSES;
export type Priority = keyof typeof PRIORITIES;

export type Ticket = {
  id: string;
  subject: string;
  customer: string;
  /** `null` when nobody has picked the ticket up. */
  assignee: string | null;
  priority: Priority;
  status: Status;
  openedAt: number;
};

export type Filters = {
  query: string;
  /** `unresolved` is every status except resolved. */
  status: Status | "unresolved" | "all";
  priority: Priority | "all";
  /** An assignee's name, `all`, or `unassigned`. */
  assignee: string;
};

export const DEFAULT_FILTERS: Filters = {
  query: "",
  status: "unresolved",
  priority: "all",
  assignee: "all",
};

const RANK = Object.keys(PRIORITIES);

/** Matching tickets, most urgent first, then longest open. */
export const selectTickets = (tickets: Ticket[], filters: Filters) => {
  const words = filters.query.toLowerCase().split(/\s+/).filter(Boolean);
  return tickets
    .filter((ticket) => {
      const haystack =
        `${ticket.id} ${ticket.subject} ${ticket.customer}`.toLowerCase();
      return (
        words.every((word) => haystack.includes(word)) &&
        (filters.status === "all" ||
          (filters.status === "unresolved"
            ? ticket.status !== "resolved"
            : ticket.status === filters.status)) &&
        (filters.priority === "all" || ticket.priority === filters.priority) &&
        (filters.assignee === "all" ||
          (ticket.assignee ?? "unassigned") === filters.assignee)
      );
    })
    .sort(
      (a, b) =>
        RANK.indexOf(a.priority) - RANK.indexOf(b.priority) ||
        a.openedAt - b.openedAt,
    );
};

export const age = (openedAt: number, now = Date.now()) => {
  const minutes = Math.max(0, Math.floor((now - openedAt) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / (60 * 24))} d`;
};

const hoursAgo = (hours: number) => Date.now() - hours * 3_600_000;

const ticket = (
  number: number,
  subject: string,
  customer: string,
  assignee: string | null,
  priority: Priority,
  status: Status,
  hours: number,
): Ticket => ({
  id: `TCK-${number}`,
  subject,
  customer,
  assignee,
  priority,
  status,
  openedAt: hoursAgo(hours),
});

/** Placeholder data. Replace with the help desk's API. */
export const SAMPLE_TICKETS: Ticket[] = [
  ticket(1042, "Checkout fails with a payment error", "Northwind Traders", "Priya Shah", "urgent", "in_progress", 3),
  ticket(1043, "Whole team locked out after SSO change", "Globex", null, "urgent", "open", 1),
  ticket(1031, "Invoices show the wrong tax rate", "Initech", "Marcus Lee", "high", "waiting", 52),
  ticket(1038, "CSV export stops at 1,000 rows", "Umbrella Labs", "Ana Ruiz", "high", "open", 20),
  ticket(1040, "Password reset email never arrives", "Hooli", null, "high", "open", 9),
  ticket(1027, "How do we add a second workspace?", "Stark Supplies", "Ana Ruiz", "normal", "waiting", 96),
  ticket(1035, "Dashboard is slow on Monday mornings", "Wayne Logistics", "Priya Shah", "normal", "in_progress", 30),
  ticket(1041, "Update the billing contact", "Northwind Traders", null, "low", "open", 5),
  ticket(1019, "Typo in the welcome email", "Globex", "Marcus Lee", "low", "resolved", 170),
  ticket(1022, "Webhook deliveries arriving twice", "Initech", "Priya Shah", "high", "resolved", 140),
];
