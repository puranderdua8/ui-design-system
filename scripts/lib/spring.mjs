// Springs as CSS (S71, D-188). A spring is a stiffness and a damping ratio
// (mass 1) that starts at 0, at rest, and settles at 1. Each one becomes a
// linear() easing and the time it takes to settle.

// Settled: within this distance of 1 for good. The last point of a curve is
// exactly 1, so this has to stay under the error bound.
const SETTLED = 0.005;
// The bound the curve keeps to is 0.01; the margin covers what falls between
// the steps the fit looks at.
const TOLERANCE = 0.0095;
// linear() positions are written to 0.1%, so a point can only sit on these.
const STEPS = 1000;

export function position({ stiffness, damping }, seconds) {
  const omega = Math.sqrt(stiffness);
  if (damping === 1)
    return 1 - Math.exp(-omega * seconds) * (1 + omega * seconds);
  const damped = omega * Math.sqrt(1 - damping ** 2);
  return (
    1 -
    Math.exp(-damping * omega * seconds) *
      (Math.cos(damped * seconds) +
        ((damping * omega) / damped) * Math.sin(damped * seconds))
  );
}

/** Milliseconds, rounded up. */
function settlingTime(spring) {
  const { stiffness, damping } = spring;
  const omega = Math.sqrt(stiffness);
  // A time by which the spring has certainly settled.
  const limit =
    damping === 1
      ? 20 / omega
      : Math.log(1 / (SETTLED * Math.sqrt(1 - damping ** 2))) /
        (damping * omega);
  const step = limit / 20000;
  let last = 20000;
  while (last > 0 && Math.abs(position(spring, last * step) - 1) <= SETTLED)
    last--;
  return Math.ceil((last + 1) * step * 1000);
}

// The fewest points on the curve whose straight lines stay within TOLERANCE: a
// shortest path over the steps. A line from step i is allowed while its slope
// stays inside the range that every step it passes leaves open.
function fit(exact, rounded) {
  const count = new Array(STEPS + 1).fill(Infinity);
  const previous = new Array(STEPS + 1);
  count[0] = 0;
  for (let i = 0; i < STEPS; i++) {
    let low = -Infinity;
    let high = Infinity;
    for (let j = i + 1; j <= STEPS && low <= high; j++) {
      const slope = (rounded[j] - rounded[i]) / (j - i);
      if (slope >= low && slope <= high && count[i] + 1 < count[j]) {
        count[j] = count[i] + 1;
        previous[j] = i;
      }
      low = Math.max(low, (exact[j] - TOLERANCE - rounded[i]) / (j - i));
      high = Math.min(high, (exact[j] + TOLERANCE - rounded[i]) / (j - i));
    }
  }
  const points = [STEPS];
  while (points[0] > 0) points.unshift(previous[points[0]]);
  return points;
}

/** { easing: "linear(…)", duration: milliseconds } */
export function springCurve(spring) {
  const { stiffness, damping } = spring;
  if (!(stiffness > 0) || !(damping > 0 && damping <= 1))
    throw new Error(
      `a spring needs a stiffness above 0 and a damping ratio above 0 and at most 1, got ${stiffness} and ${damping}`,
    );
  const duration = settlingTime(spring);
  const exact = Array.from({ length: STEPS + 1 }, (_, i) =>
    position(spring, ((i / STEPS) * duration) / 1000),
  );
  const rounded = exact.map((x) => Math.round(x * 1000) / 1000);
  rounded[STEPS] = 1;
  const stops = fit(exact, rounded).map((i) =>
    i === 0 || i === STEPS ? `${rounded[i]}` : `${rounded[i]} ${i / 10}%`,
  );
  return { easing: `linear(${stops.join(", ")})`, duration };
}

// The `motion.spring.<kind>.<speed>` and `…-duration` tokens for a token tree
// that holds `spring.<kind>.<speed>.{stiffness,damping}`.
export function springTokens(tree) {
  const spring = {};
  for (const [kind, speeds] of Object.entries(tree.spring ?? {})) {
    if (kind.startsWith("$")) continue;
    spring[kind] = {};
    for (const [speed, token] of Object.entries(speeds)) {
      if (speed.startsWith("$")) continue;
      const values = {
        stiffness: token.stiffness.$value,
        damping: token.damping.$value,
      };
      // Colour and opacity must not overshoot.
      if (kind === "effects" && values.damping !== 1)
        throw new Error(
          `spring.effects.${speed}: the damping ratio of an effects spring is 1, got ${values.damping}`,
        );
      const { easing, duration } = springCurve(values);
      spring[kind][speed] = { $type: "other", $value: easing };
      spring[kind][`${speed}-duration`] = {
        $type: "other",
        $value: `${duration}ms`,
      };
    }
  }
  return { motion: { spring } };
}
