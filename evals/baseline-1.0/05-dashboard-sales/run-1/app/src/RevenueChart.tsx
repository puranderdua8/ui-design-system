import { Text } from "@puranderdua/ui";
import { useState, type KeyboardEvent, type PointerEvent } from "react";

import { cumulative, roundMoney, TODAY } from "./data";

const current = cumulative(12, TODAY);
const previous = cumulative(11, 30);
const DAYS = 31;
const STEP = 5000_00;
const max = Math.ceil(Math.max(...current, ...previous) / STEP) * STEP;

// Plot coordinates are 0..100 and stretch with the box; text stays in HTML.
const x = (day: number) => ((day - 1) / (DAYS - 1)) * 100;
const y = (value: number) => 100 - (value / max) * 100;
const path = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${x(i + 1)},${y(v)}`).join("");

const series = [
  { name: "December", values: current, color: "var(--ds-accent-border)" },
  { name: "November", values: previous, color: "var(--ds-text-muted)" },
];

export const RevenueChart = () => {
  const [day, setDay] = useState<number | null>(null);
  const clamp = (d: number) => Math.min(30, Math.max(1, d));

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setDay(clamp(Math.round(((e.clientX - box.left) / box.width) * (DAYS - 1)) + 1));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setDay((d) => clamp((d ?? TODAY) + (e.key === "ArrowRight" ? 1 : -1)));
  };

  const readout = (d: number) =>
    series
      .map((s) => `${s.name} ${d}: ${s.values[d - 1] === undefined ? "no data yet" : roundMoney(s.values[d - 1]!)}`)
      .join(", ");

  return (
    <figure className="flex flex-col gap-3">
      <div className="flex gap-4" aria-hidden="true">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-2">
            <span className="h-0.5 w-4" style={{ background: s.color }} />
            <Text as="span" variant="caption">{s.name}</Text>
          </span>
        ))}
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-x-2">
        <div className="relative w-12 text-right" aria-hidden="true">
          {[1, 0.5, 0].map((f) => (
            <span key={f} className="absolute right-0 -translate-y-1/2 text-ds-caption text-ds-text-muted" style={{ top: `${(1 - f) * 100}%` }}>
              ${(max * f) / 100_000}k
            </span>
          ))}
        </div>
        <div
          className="relative h-56 touch-pan-y ds-focus-ring"
          tabIndex={0}
          role="group"
          aria-label="Running revenue by day, December against November. Use left and right arrows to read values."
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setDay(null)}
          onKeyDown={onKey}
          onBlur={() => setDay(null)}
        >
          <svg className="size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((g) => (
              <line key={g} x1="0" x2="100" y1={g} y2={g} stroke="var(--ds-border-default)" vectorEffect="non-scaling-stroke" />
            ))}
            {day !== null && (
              <line x1={x(day)} x2={x(day)} y1="0" y2="100" stroke="var(--ds-border-strong)" vectorEffect="non-scaling-stroke" />
            )}
            {[...series].reverse().map((s) => (
              <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {series.map((s) => {
            // Marker on the hovered day, or on the latest point when idle.
            const d = day ?? s.values.length;
            const value = s.values[d - 1];
            if (value === undefined) return null;
            return (
              <span
                key={s.name}
                className="absolute size-2 -translate-1/2 rounded-full ring-2 ring-ds-canvas"
                style={{ left: `${x(d)}%`, top: `${y(value)}%`, background: s.color }}
              />
            );
          })}
          {day !== null && (
            <div
              className="pointer-events-none absolute top-0 rounded-ds-control border border-ds-border bg-ds-surface-raised px-3 py-2 whitespace-nowrap shadow-ds-overlay"
              style={x(day) > 50 ? { right: `${100 - x(day) + 2}%` } : { left: `${x(day) + 2}%` }}
            >
              {series.map((s) => (
                <Text key={s.name} variant="caption">
                  {s.name.slice(0, 3)} {day}:{" "}
                  <strong className="text-ds-text">{s.values[day - 1] === undefined ? "–" : roundMoney(s.values[day - 1]!)}</strong>
                </Text>
              ))}
            </div>
          )}
        </div>
        <div />
        <div className="relative h-6" aria-hidden="true">
          {[1, 10, 20, 30].map((d) => (
            <span key={d} className="absolute top-1 -translate-x-1/2 text-ds-caption text-ds-text-muted" style={{ left: `${x(d)}%` }}>
              {d}
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{day === null ? "" : readout(day)}</p>

      <details>
        <summary className="cursor-pointer text-ds-caption text-ds-text-muted ds-focus-ring">Show as table</summary>
        <div className="max-h-56 overflow-auto" tabIndex={0} role="region" aria-label="Running revenue table">
          <table className="w-full text-ds-caption tabular-nums">
            <thead>
              <tr className="text-left">
                <th scope="col">Day</th>
                {series.map((s) => <th key={s.name} scope="col" className="text-right">{s.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {previous.map((value, i) => (
                <tr key={i}>
                  <th scope="row" className="text-left font-normal">{i + 1}</th>
                  <td className="text-right">{current[i] === undefined ? "–" : roundMoney(current[i]!)}</td>
                  <td className="text-right">{roundMoney(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};
