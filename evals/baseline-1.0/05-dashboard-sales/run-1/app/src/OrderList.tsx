import { Button, Card, CardContent, CardHeader, CardTitle, Text, ToggleGroup, ToggleGroupItem } from "@puranderdua/ui";
import { useState } from "react";

import { money, orders, type Status } from "./data";

const statuses: Record<Status, { label: string; icon: string }> = {
  completed: { label: "Completed", icon: "✓" },
  processing: { label: "Processing", icon: "◷" },
  refunded: { label: "Refunded", icon: "↩" },
  cancelled: { label: "Cancelled", icon: "✕" },
};

type Filter = Status | "all";

const PAGE = 10;
const recent = orders.filter((o) => o.month === 12).reverse();
const filters: Filter[] = ["all", "processing", "completed", "refunded", "cancelled"];

export const OrderList = () => {
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);
  const matching = filter === "all" ? recent : recent.filter((o) => o.status === filter);
  const shown = matching.slice(0, limit);

  return (
    <Card as="section" aria-labelledby="orders-title">
      <CardHeader>
        <CardTitle as="h2" id="orders-title">Recent orders</CardTitle>
        <Text variant="caption" aria-live="polite">
          Showing {shown.length} of {matching.length} December orders, newest first
        </Text>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ToggleGroup
          type="single"
          aria-label="Filter orders by status"
          value={filter}
          onValueChange={(value) => {
            // Radix sends "" when the pressed item is clicked again; keep the filter.
            if (!value) return;
            setFilter(value as Filter);
            setLimit(PAGE);
          }}
        >
          {filters.map((f) => (
            <ToggleGroupItem key={f} value={f}>
              {f === "all" ? "All" : statuses[f].label} (
              {f === "all" ? recent.length : recent.filter((o) => o.status === f).length})
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {shown.length === 0 ? (
          <Text>No orders with this status this month.</Text>
        ) : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Orders table">
            <table className="w-full min-w-[34rem] text-ds-body tabular-nums">
              <thead>
                <tr className="border-b border-ds-border text-left text-ds-label">
                  <th scope="col" className="py-2 pr-4">Order</th>
                  <th scope="col" className="py-2 pr-4">Date</th>
                  <th scope="col" className="py-2 pr-4">Customer</th>
                  <th scope="col" className="py-2 pr-4 text-right">Items</th>
                  <th scope="col" className="py-2 pr-4 text-right">Total</th>
                  <th scope="col" className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => (
                  <tr key={o.id} className="border-b border-ds-border whitespace-nowrap">
                    <th scope="row" className="py-2 pr-4 text-left font-normal">{o.id}</th>
                    <td className="py-2 pr-4">Dec {o.day}</td>
                    <td className="py-2 pr-4">{o.customer}</td>
                    <td className="py-2 pr-4 text-right">{o.items}</td>
                    <td className="py-2 pr-4 text-right">{money(o.total)}</td>
                    <td className="py-2">
                      <span aria-hidden="true" className="inline-block w-5">{statuses[o.status].icon}</span>
                      {statuses[o.status].label}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {shown.length < matching.length && (
          <Button variant="secondary" className="self-start" onClick={() => setLimit(limit + PAGE)}>
            Show more
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
