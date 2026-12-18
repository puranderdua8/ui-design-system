import type { CSSProperties } from "react";

import "./bouquet.css";

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

const STEMS = [
  "M120 180 C108 140 84 118 72 90",
  "M120 180 C118 130 120 100 120 62",
  "M120 180 C132 140 156 118 168 90",
  "M120 180 C112 150 100 138 90 130",
  "M120 180 C128 150 140 138 150 130",
];

const LEAVES = [
  { x: 96, y: 135, angle: -65 },
  { x: 144, y: 135, angle: 65 },
  { x: 119, y: 112, angle: -30 },
  { x: 84, y: 112, angle: -90 },
  { x: 156, y: 112, angle: 90 },
];

const BLOOMS = [
  { x: 72, y: 90, size: 0.9, petal: "accent-300", heart: "accent-600", at: 0.65 },
  { x: 168, y: 90, size: 0.9, petal: "accent-200", heart: "accent-500", at: 0.8 },
  { x: 120, y: 62, size: 1.2, petal: "red-600", heart: "accent-200", at: 0.95 },
  { x: 90, y: 128, size: 0.6, petal: "accent-100", heart: "accent-400", at: 1.1 },
  { x: 150, y: 128, size: 0.6, petal: "accent-400", heart: "accent-100", at: 1.2 },
];

// Where each loose petal ends up, relative to the middle of the bouquet.
const CONFETTI = [
  [-104, -34], [-86, -76], [-44, -92], [42, -94], [88, -70],
  [106, -28], [-98, 24], [100, 30], [-62, -52], [64, -48],
];

const color = (name: string) => `var(--ds-color-${name})`;

/** Decorative: the heading next to it carries the message. */
export const Bouquet = () => (
  <svg
    className="bouquet h-auto w-full max-w-72 overflow-visible"
    viewBox="0 0 240 230"
    aria-hidden="true"
    focusable="false"
  >
    <g fill="none" stroke={color("brand-600")} strokeWidth="4" strokeLinecap="round">
      {STEMS.map((d, i) => (
        <path key={d} className="bouquet-stem" style={delay(0.15 + i * 0.06)} d={d} pathLength={1} />
      ))}
    </g>

    {LEAVES.map(({ x, y, angle }, i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <path
          className="bouquet-pop"
          style={delay(0.5 + i * 0.07)}
          d="M0 0 C-12 -10 -10 -26 0 -34 C10 -26 12 -10 0 0Z"
          fill={color(i % 2 ? "brand-400" : "brand-500")}
        />
      </g>
    ))}

    {BLOOMS.map(({ x, y, size, petal, heart, at }) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
        <g className="bouquet-pop" style={delay(at)}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse key={angle} cy="-15" rx="11" ry="16" transform={`rotate(${angle})`} fill={color(petal)} />
          ))}
          <circle r="9" fill={color(heart)} />
        </g>
      </g>
    ))}

    <g className="bouquet-wrap">
      <path d="M78 148 L120 164 L162 148 L134 222 L106 222Z" fill={color("accent-100")} />
      <path d="M78 148 L120 164 L106 222Z" fill={color("accent-200")} />
      <path
        d="M120 186 C96 170 94 198 120 188 C146 198 144 170 120 186 M120 187 L108 210 M120 187 L132 210"
        fill="none"
        stroke={color("brand-700")}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    {CONFETTI.map(([dx, dy], i) => (
      <g key={i} transform="translate(120 100)">
        <ellipse
          className="bouquet-confetti"
          style={{ ...delay(1.15 + (i % 3) * 0.08), "--dx": `${dx}px`, "--dy": `${dy}px` } as CSSProperties}
          rx="4"
          ry="7"
          fill={color(["accent-300", "red-600", "brand-400"][i % 3])}
        />
      </g>
    ))}
  </svg>
);
