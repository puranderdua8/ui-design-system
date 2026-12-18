import {
  Button,
  Card,
  Cluster,
  Container,
  Field,
  Heading,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Stack,
  Text,
  cn,
} from "@puranderdua/ui";
import { useRef, useState } from "react";

import {
  DEFAULT_FILTERS,
  PRIORITIES,
  SAMPLE_TICKETS,
  STATUSES,
  age,
  selectTickets,
  type Filters,
  type Priority,
  type Status,
  type Ticket,
} from "./tickets";

type Change = { id: string; from: Status; to: Status };

const PRIORITY_STYLES: Record<Priority, string> = {
  urgent: "border-ds-danger-border bg-ds-danger-bg text-ds-danger-fg font-semibold",
  high: "border-ds-danger-border text-ds-text font-semibold",
  normal: "border-ds-border-strong text-ds-text",
  low: "border-ds-border text-ds-text-muted",
};

const FilterSelect = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) => (
  <Field label={label} className="min-w-40 flex-1">
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(([key, text]) => (
          <SelectItem key={key} value={key}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </Field>
);

const TicketRow = ({
  ticket,
  onStatusChange,
}: {
  ticket: Ticket;
  onStatusChange: (status: Status) => void;
}) => (
  <Card as="li">
    <div className="grid items-center gap-ds-gap-sm px-ds-gap-md md:grid-cols-[6rem_minmax(0,1fr)_10rem_14rem]">
      <span
        className={cn(
          "ds-border ds-type-caption justify-self-start rounded-ds-pill px-3 py-0.5",
          PRIORITY_STYLES[ticket.priority],
        )}
      >
        <span className="sr-only">Urgency: </span>
        {PRIORITIES[ticket.priority]}
      </span>

      <div className="min-w-0">
        <Heading as="h2" variant="h3" className="ds-type-label break-words">
          {ticket.subject}
        </Heading>
        <Text variant="caption" className="text-ds-text-muted">
          {ticket.id} · {ticket.customer} · opened {age(ticket.openedAt)} ago
        </Text>
      </div>

      <Text
        variant="caption"
        className={ticket.assignee ? undefined : "text-ds-text-muted italic"}
      >
        <span className="sr-only">Handled by: </span>
        {ticket.assignee ?? "Unassigned"}
      </Text>

      <Select
        value={ticket.status}
        onValueChange={(value) => onStatusChange(value as Status)}
      >
        <SelectTrigger size="sm" aria-label={`Status of ${ticket.id}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(STATUSES).map(([key, text]) => (
            <SelectItem key={key} value={key}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </Card>
);

export const App = () => {
  const [tickets, setTickets] = useState(SAMPLE_TICKETS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [change, setChange] = useState<Change | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = selectTickets(tickets, filters);
  const assignees = [...new Set(tickets.flatMap((t) => t.assignee ?? []))].sort();
  const unresolved = tickets.filter((t) => t.status !== "resolved");
  const urgentCount = unresolved.filter((t) => t.priority === "urgent").length;
  const unassignedCount = unresolved.filter((t) => !t.assignee).length;
  const filtered = Object.entries(DEFAULT_FILTERS).some(
    ([key, value]) => filters[key as keyof Filters] !== value,
  );

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const setStatus = (id: string, status: Status) =>
    setTickets((current) =>
      current.map((t) => (t.id === id ? { ...t, status } : t)),
    );

  const changeStatus = (ticket: Ticket, to: Status) => {
    setStatus(ticket.id, to);
    setChange({ id: ticket.id, from: ticket.status, to });
    // If the new status filters the row out, its focused control goes with it.
    // Wait for the menu to close, then move focus somewhere useful.
    setTimeout(() => {
      if (document.activeElement === document.body) undoRef.current?.focus();
    }, 50);
  };

  const undo = () => {
    if (!change) return;
    setStatus(change.id, change.from);
    setChange(null);
    searchRef.current?.focus();
  };

  return (
    <Container as="main" size="xl" className="py-8">
      <Stack gap="lg">
        <header>
          <Heading as="h1" variant="h2">
            Support tickets
          </Heading>
          <Text className="text-ds-text-muted">
            {unresolved.length} unresolved · {urgentCount} urgent ·{" "}
            {unassignedCount} unassigned
          </Text>
        </header>

        <search>
          <Cluster gap="sm" align="end">
            <Field label="Search" className="min-w-60 flex-[2]">
              <Input
                ref={searchRef}
                type="search"
                placeholder="Subject, customer or ticket ID"
                value={filters.query}
                onChange={(event) => set("query", event.target.value)}
              />
            </Field>
            <FilterSelect
              label="Status"
              value={filters.status}
              options={[
                ["unresolved", "Unresolved"],
                ...Object.entries(STATUSES),
                ["all", "All"],
              ]}
              onChange={(value) => set("status", value as Filters["status"])}
            />
            <FilterSelect
              label="Urgency"
              value={filters.priority}
              options={[["all", "Any"], ...Object.entries(PRIORITIES)]}
              onChange={(value) => set("priority", value as Filters["priority"])}
            />
            <FilterSelect
              label="Handled by"
              value={filters.assignee}
              options={[
                ["all", "Anyone"],
                ["unassigned", "Unassigned"],
                ...assignees.map((name): [string, string] => [name, name]),
              ]}
              onChange={(value) => set("assignee", value)}
            />
          </Cluster>
        </search>

        <Cluster gap="sm" justify="between" align="center">
          <Text variant="caption" role="status">
            {visible.length} of {tickets.length} tickets
          </Text>
          {filtered && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                searchRef.current?.focus();
              }}
            >
              Reset filters
            </Button>
          )}
        </Cluster>

        {visible.length > 0 ? (
          <Stack as="ul" gap="sm">
            {visible.map((ticket) => (
              <TicketRow
                key={ticket.id}
                ticket={ticket}
                onStatusChange={(status) => changeStatus(ticket, status)}
              />
            ))}
          </Stack>
        ) : (
          <Text>
            No tickets match. Try a different search, or set Status to All.
          </Text>
        )}

        {/* Always mounted, so screen readers hear the message appear. */}
        <div role="status" className="ds-layer-sticky sticky bottom-4">
          {change && (
            <Card variant="raised">
              <Cluster
                gap="sm"
                justify="between"
                align="center"
                className="px-ds-gap-md"
              >
                <Text variant="caption">
                  {change.id} changed to {STATUSES[change.to]}.
                </Text>
                <Button
                  ref={undoRef}
                  variant="secondary"
                  size="sm"
                  onClick={undo}
                >
                  Undo
                </Button>
              </Cluster>
            </Card>
          )}
        </div>
      </Stack>
    </Container>
  );
};
