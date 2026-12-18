import type { Colour, ViewId } from "./data";

type Props = { view: ViewId; colour: Colour; label?: string; className?: string };

/** Drawn stand-in for product photography. Without a `label` it is decorative. */
export const BackpackImage = ({ view, colour, label, className }: Props) => {
  const { body, shade, trim } = colour;
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <rect width="400" height="400" fill="#eeece7" />
      <ellipse cx="200" cy="352" rx="120" ry="12" fill="#000" opacity="0.1" />
      {view === "front" && (
        <>
          <path d="M165 85c0-50 70-50 70 0" fill="none" stroke={trim} strokeWidth="13" />
          <rect x="95" y="70" width="210" height="280" rx="70" fill={body} />
          <path d="M110 160q90-45 180 0" fill="none" stroke={trim} strokeWidth="6" />
          <rect x="125" y="210" width="150" height="115" rx="30" fill={shade} />
          <path d="M145 235h110" stroke={trim} strokeWidth="6" strokeLinecap="round" />
          <rect x="185" y="175" width="30" height="20" rx="4" fill="#d9c8a0" />
        </>
      )}
      {view === "side" && (
        <>
          <path d="M255 110c55 30 50 160-5 215" fill="none" stroke={trim} strokeWidth="18" />
          <path d="M140 140q0-70 70-70t55 90v190H140z" fill={body} />
          <path d="M140 205c-45 10-45 110 0 135z" fill={shade} />
          <rect x="170" y="240" width="70" height="95" rx="18" fill={shade} />
          <path d="M170 258h70" stroke={trim} strokeWidth="6" />
          <path d="M205 100v120" stroke={trim} strokeWidth="5" />
        </>
      )}
      {view === "back" && (
        <>
          <path d="M165 85c0-50 70-50 70 0" fill="none" stroke={trim} strokeWidth="13" />
          <rect x="95" y="70" width="210" height="280" rx="70" fill={shade} />
          <rect x="130" y="110" width="140" height="190" rx="35" fill={body} />
          <path d="M160 85c-55 80-55 160-30 250M240 85c55 80 55 160 30 250" fill="none" stroke={trim} strokeWidth="24" strokeLinecap="round" />
          <path d="M145 170h110" stroke={trim} strokeWidth="8" />
        </>
      )}
      {view === "open" && (
        <>
          <path d="M100 150q0-120 100-120t100 120z" fill={shade} />
          <path d="M122 145q5-90 78-92t78 92z" fill="#d9c8a0" />
          <rect x="140" y="80" width="120" height="120" rx="8" fill="#9aa0a8" />
          <rect x="150" y="90" width="100" height="100" rx="4" fill="#3c4048" />
          <path d="M95 150h210v130q0 70-70 70h-70q-70 0-70-70z" fill={body} />
          <path d="M95 150h210" stroke={trim} strokeWidth="10" />
          <rect x="125" y="220" width="150" height="105" rx="30" fill={shade} />
        </>
      )}
    </svg>
  );
};
