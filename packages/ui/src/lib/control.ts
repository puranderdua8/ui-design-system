/**
 * Height, padding and text size of a control (`size` = xs | sm | md | lg | xl).
 * One map for Button, Input and SelectTrigger (R12). Static strings, never
 * built from parts.
 */
export const controlSizeClasses = {
  xs: "h-ds-control-xs px-ds-control-px-xs text-ds-control-xs",
  sm: "h-ds-control-sm px-ds-control-px-sm text-ds-control-sm",
  md: "h-ds-control-md px-ds-control-px-md text-ds-control-md",
  lg: "h-ds-control-lg px-ds-control-px-lg text-ds-control-lg",
  xl: "h-ds-control-xl px-ds-control-px-xl text-ds-control-xl",
} as const;
