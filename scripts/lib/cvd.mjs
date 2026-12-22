// How far apart colours look, to normal vision and under the three common kinds
// of colour-vision deficiency. Simulation: Machado, Oliveira and Fernandes
// (2009) at full severity, applied to linear sRGB. Distance: Euclidean in OKLab.

const VISION = {
  "normal vision": [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const linear = ([r, g, b]) =>
  [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });

function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const seen = (rgb, matrix) => {
  const v = linear(rgb);
  return oklab(
    matrix.map((row) =>
      Math.min(1, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2])),
    ),
  );
};

// For each kind of vision, the closest two of the colours: [{ vision, a, b,
// distance }], where a and b are indexes into `colours` ([r, g, b], 0-255).
export function closestPairs(colours) {
  return Object.entries(VISION).map(([vision, matrix]) => {
    const points = colours.map((c) => seen(c, matrix));
    let closest = { vision, a: 0, b: 1, distance: Infinity };
    points.forEach((p, a) => {
      for (let b = a + 1; b < points.length; b++) {
        const distance = Math.hypot(...p.map((v, k) => v - points[b][k]));
        if (distance < closest.distance) closest = { vision, a, b, distance };
      }
    });
    return closest;
  });
}
