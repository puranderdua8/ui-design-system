const shapes = {
  mug: "M50 45h80v75q0 25-25 25H75q-25 0-25-25z M130 62h10a24 24 0 0 1 0 48h-10v-13h9a11 11 0 0 0 0-22h-9z",
  bowl: "M30 70h140q-5 62-55 68v7H85v-7q-50-6-55-68z",
  vase: "M82 20h36v10l-6 6v18q38 18 38 55 0 30-22 41H72q-22-11-22-41 0-37 38-55V36l-6-6z",
};

export type Shape = keyof typeof shapes;

/** Decorative drawing of a pot; hidden from screen readers. */
export const Pot = ({ shape, className }: { shape: Shape; className?: string }) => (
  <svg viewBox="0 0 200 170" className={className} aria-hidden="true" focusable="false" fill="currentColor">
    <path d={shapes[shape]} />
    <ellipse cx="100" cy="155" rx="75" ry="4" opacity="0.25" />
  </svg>
);
