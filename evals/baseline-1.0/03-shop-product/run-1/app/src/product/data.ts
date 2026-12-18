export const colours = [
  { id: "moss", name: "Moss", body: "#5b6b45", shade: "#465336", trim: "#2f3825" },
  { id: "clay", name: "Clay", body: "#b4603f", shade: "#964c30", trim: "#5e2f1f" },
  { id: "slate", name: "Slate", body: "#56687a", shade: "#435261", trim: "#2b353f" },
  { id: "ink", name: "Ink", body: "#2b2d33", shade: "#1e2024", trim: "#6b6f78" },
] as const;

export const sizes = [
  { id: "18", name: "18 L", price: 89, fits: "13″ laptop", dimensions: "42 × 28 × 15 cm", weight: "720 g" },
  { id: "26", name: "26 L", price: 109, fits: "16″ laptop", dimensions: "48 × 31 × 18 cm", weight: "910 g" },
] as const;

export type Colour = (typeof colours)[number];
export type ColourId = Colour["id"];
export type Size = (typeof sizes)[number];
export type SizeId = Size["id"];

export const views = [
  { id: "front", name: "Front" },
  { id: "side", name: "Side" },
  { id: "back", name: "Back" },
  { id: "open", name: "Open" },
] as const;

export type ViewId = (typeof views)[number]["id"];

/** Colour and size combinations with no stock. */
export const isSoldOut = (colour: ColourId, size: SizeId) => colour === "moss" && size === "26";

export const maxPerLine = 5;

export const formatPrice = (pounds: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pounds);
