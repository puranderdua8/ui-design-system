// node --test scripts/lib/spring.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { URL } from "node:url";
import { position, springCurve, springTokens } from "./spring.mjs";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const defaults = read("../../tokens/defaults/tokens.json");

// Every spring the system ships: the defaults, then each theme's overrides.
const shipped = ["base", "corporate", "nature", "quirky", "aurora"].flatMap(
  (theme) => {
    const own = read(`../../tokens/themes/${theme}/effects.json`).spring ?? {};
    return ["spatial", "effects"].flatMap((kind) =>
      ["fast", "normal", "slow"].map((speed) => {
        const token = own[kind]?.[speed] ?? defaults.spring[kind][speed];
        return {
          name: `${theme} ${kind} ${speed}`,
          kind,
          stiffness: token.stiffness.$value,
          damping: token.damping.$value,
        };
      }),
    );
  },
);

// The points of a linear() as [position 0..1, value].
const points = (easing) =>
  easing
    .slice("linear(".length, -1)
    .split(", ")
    .map((stop, i, all) => {
      const [value, at] = stop.split(" ");
      const fallback = i === 0 ? 0 : i === all.length - 1 ? 1 : NaN;
      return [at ? parseFloat(at) / 100 : fallback, Number(value)];
    });

const sample = (curve, at) => {
  const next = curve.findIndex(([x]) => x >= at);
  if (next === 0) return curve[0][1];
  const [x0, y0] = curve[next - 1];
  const [x1, y1] = curve[next];
  return y0 + ((y1 - y0) * (at - x0)) / (x1 - x0);
};

test("the position follows the spring's equation of motion", () => {
  for (const spring of shipped) {
    // x'' = stiffness * (1 - x) - 2 * damping * sqrt(stiffness) * x'
    const h = 1e-5;
    for (const t of [0.01, 0.05, 0.1, 0.3]) {
      const [before, x, after] = [t - h, t, t + h].map((s) =>
        position(spring, s),
      );
      const acceleration = (after - 2 * x + before) / h ** 2;
      const speed = (after - before) / (2 * h);
      const expected =
        spring.stiffness * (1 - x) -
        2 * spring.damping * Math.sqrt(spring.stiffness) * speed;
      assert.ok(
        Math.abs(acceleration - expected) < spring.stiffness * 1e-3,
        `${spring.name} at ${t}s`,
      );
    }
  }
});

test("every sampled curve stays within 1% of the exact equation", () => {
  for (const spring of shipped) {
    const { easing, duration } = springCurve(spring);
    const curve = points(easing);
    assert.deepEqual(curve[0], [0, 0], spring.name);
    assert.deepEqual(curve.at(-1), [1, 1], spring.name);
    let worst = 0;
    for (let i = 0; i <= 20000; i++) {
      const at = i / 20000;
      const exact = position(spring, (at * duration) / 1000);
      worst = Math.max(worst, Math.abs(sample(curve, at) - exact));
    }
    assert.ok(worst < 0.01, `${spring.name}: ${worst}`);
    // Past the duration the spring stays where the curve left it.
    for (let i = 1; i <= 1000; i++)
      assert.ok(
        Math.abs(position(spring, (duration / 1000) * (1 + i / 500)) - 1) <
          0.01,
        `${spring.name} has not settled`,
      );
  }
});

test("effects springs never pass 1; a bouncy spatial spring does", () => {
  for (const spring of shipped.filter((s) => s.kind === "effects"))
    for (const [, value] of points(springCurve(spring).easing))
      assert.ok(value <= 1, spring.name);
  const bouncy = springCurve({ stiffness: 800, damping: 0.6 });
  assert.ok(points(bouncy.easing).some(([, value]) => value > 1));
});

test("an effects spring that could overshoot fails the build", () => {
  const value = ($value) => ({ $value });
  assert.throws(
    () =>
      springTokens({
        spring: {
          effects: {
            fast: { stiffness: value(800), damping: value(0.9) },
          },
        },
      }),
    /spring\.effects\.fast/,
  );
  for (const bad of [
    { stiffness: 0, damping: 1 },
    { stiffness: 100, damping: 0 },
    { stiffness: 100, damping: 1.2 },
  ])
    assert.throws(() => springCurve(bad), /a spring needs/);
});
