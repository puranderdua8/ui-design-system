// Draws one frame of the pull-back from Earth. `p` runs from 0 (low orbit) to 1 (the dot).

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpolates through [progress, value] stops on a log scale. */
const logStops = (p: number, stops: [number, number][]) => {
  const i = stops.findIndex(([at]) => p <= at);
  if (i === 0) return stops[0][1];
  if (i < 0) return stops[stops.length - 1][1];
  const [a, from] = stops[i - 1];
  const [b, to] = stops[i];
  return from * (to / from) ** ((p - a) / (b - a));
};

export const distanceKm = (p: number) =>
  logStops(p, [
    [0.05, 400],
    [0.36, 36_000],
    [0.6, 384_400],
    [0.88, 6_000_000_000],
  ]);

/** Deterministic noise, so every frame draws the same stars and coastlines. */
const random = (seed: number) => () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647;

const next = random(7);
const stars = Array.from({ length: 260 }, () => ({
  x: next(),
  y: next(),
  size: 0.4 + next() * 1.1,
  alpha: 0.25 + next() * 0.65,
}));

// Land and cloud positions are in Earth radii from the centre.
// The first few sit near the north edge, which is all that shows at the start.
const blob = (x: number, y: number, radius: number) =>
  Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    const reach = radius * (0.55 + next() * 0.75);
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach * 0.7];
  });

const land = [
  blob(-0.17, -0.94, 0.1),
  blob(0.2, -0.9, 0.13),
  blob(0.03, -0.82, 0.07),
  blob(-0.42, -0.35, 0.27),
  blob(-0.25, 0.25, 0.19),
  blob(0.42, -0.2, 0.3),
  blob(0.3, 0.45, 0.16),
];

const clouds = Array.from({ length: 70 }, (_, i) => {
  const north = i < 30;
  return {
    x: north ? (next() - 0.5) * 0.8 : (next() - 0.5) * 1.8,
    y: north ? -1 + next() * 0.14 : (next() - 0.5) * 1.8,
    length: 0.03 + next() * 0.12,
    tilt: (next() - 0.5) * 0.5,
  };
});

const circle = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
};

export const drawScene = (
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
) => {
  const min = Math.min(w, h);
  const r = logStops(p, [
    [0, Math.max(w, h) * 1.7],
    [0.36, min * 0.25],
    [0.6, min * 0.07],
    [0.88, 1.6],
  ]);
  const cx = w / 2;
  // The horizon starts low on screen and the globe rises to the middle.
  const cy = mix(h * 0.72 + r, h * 0.48, smooth(p / 0.36));

  c.fillStyle = "#04060c";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#fff";
  for (const star of stars) {
    c.globalAlpha = star.alpha;
    circle(c, star.x * w, star.y * h, star.size);
    c.fill();
  }
  c.globalAlpha = 1;

  // The band of scattered sunlight from Voyager 1's photograph.
  const beam = smooth((p - 0.76) / 0.14);
  if (beam > 0) {
    c.save();
    c.translate(cx, cy);
    c.rotate(-1.15);
    const half = min * 0.09;
    const light = c.createLinearGradient(0, -half, 0, half);
    light.addColorStop(0, "rgba(190,140,100,0)");
    light.addColorStop(0.5, `rgba(190,140,100,${0.24 * beam})`);
    light.addColorStop(1, "rgba(190,140,100,0)");
    c.fillStyle = light;
    c.fillRect(-w - h, -half, (w + h) * 2, half * 2);
    c.restore();
  }

  // Atmosphere.
  const halo = r + Math.max(6, Math.min(r * 0.09, min * 0.07));
  const glow = c.createRadialGradient(cx, cy, r * 0.98, cx, cy, halo);
  glow.addColorStop(0, "rgba(110,180,255,0.75)");
  glow.addColorStop(1, "rgba(60,120,255,0)");
  c.fillStyle = glow;
  circle(c, cx, cy, halo);
  c.fill();

  c.save();
  circle(c, cx, cy, r);
  c.clip();
  const ocean = c.createRadialGradient(
    cx - r * 0.3,
    cy - r * 0.9,
    0,
    cx,
    cy,
    r * 1.1,
  );
  ocean.addColorStop(0, "#4ea3e0");
  ocean.addColorStop(0.55, "#1c5c9e");
  ocean.addColorStop(1, "#08234a");
  c.fillStyle = ocean;
  c.fillRect(0, 0, w, h);

  c.fillStyle = "#4f7f58";
  for (const points of land) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(cx + x * r, cy + y * r);
    c.fill();
  }

  c.strokeStyle = "rgba(255,255,255,0.22)";
  c.lineCap = "round";
  c.lineWidth = Math.min(r * 0.02, 26);
  for (const cloud of clouds) {
    c.beginPath();
    c.ellipse(
      cx + cloud.x * r,
      cy + cloud.y * r,
      cloud.length * r,
      cloud.length * r * 0.18,
      cloud.tilt,
      0,
      4,
    );
    c.stroke();
  }

  // Night side, once the whole globe is in view.
  const night = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  night.addColorStop(0.45, "rgba(2,4,12,0)");
  night.addColorStop(0.85, `rgba(2,4,12,${0.85 * smooth(p / 0.36)})`);
  c.fillStyle = night;
  c.fillRect(0, 0, w, h);
  c.restore();

  // The Moon, drawn much closer than it really is so it stays on screen.
  const moon = smooth((p - 0.38) / 0.1) * (1 - smooth((p - 0.66) / 0.1));
  if (moon > 0) {
    c.globalAlpha = moon;
    c.fillStyle = "#b9bcc4";
    circle(c, cx + Math.min(r * 4, w * 0.36), cy - r * 1.2, r * 0.27);
    c.fill();
    c.globalAlpha = 1;
  }

  // At the end Earth is only a few pixels wide, so ring it.
  if (beam > 0) {
    c.strokeStyle = `rgba(255,255,255,${0.7 * beam})`;
    c.lineWidth = 1;
    circle(c, cx, cy, 16);
    c.stroke();
    c.fillStyle = `rgba(190,220,255,${beam})`;
    circle(c, cx, cy, 1.8);
    c.fill();
  }
};
