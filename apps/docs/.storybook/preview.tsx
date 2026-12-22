import type { Decorator, Preview } from "@storybook/react-vite";
import { ThemeScope, type ThemeMode } from "@puranderdua/ui";
import aurora from "@puranderdua/ui/themes/aurora.json";
import base from "@puranderdua/ui/themes/base.json";
import corporate from "@puranderdua/ui/themes/corporate.json";
import nature from "@puranderdua/ui/themes/nature.json";
import quirky from "@puranderdua/ui/themes/quirky.json";
import "../src/styles.css";

// Each theme's resolved var map (D-048: apps never hand-write theme values).
const themes = { base, corporate, nature, quirky, aurora } as const;
type ThemeName = keyof typeof themes;

const isThemeName = (value: unknown): value is ThemeName =>
  typeof value === "string" && value in themes;

const isMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "system";

// Wraps every story in a ThemeScope so the theme's vars apply and portals
// (Select, later Dialog and Tooltip) render inside the theme.
const withTheme: Decorator = (Story, context) => {
  const name: ThemeName = isThemeName(context.globals.theme)
    ? context.globals.theme
    : "base";
  const mode: ThemeMode = isMode(context.globals.mode)
    ? context.globals.mode
    : "light";
  return (
    <ThemeScope
      theme={name}
      vars={themes[name].vars}
      darkVars={themes[name].dark.vars}
      mode={mode}
      style={{
        backgroundColor: "var(--ds-surface-canvas)",
        color: "var(--ds-text-primary)",
        fontFamily: "var(--ds-font-family-body)",
      }}
    >
      <Story />
    </ThemeScope>
  );
};

const preview: Preview = {
  // Every component gets a Docs page: props table from the types, plus the
  // usage and accessibility notes in each story file's `docs.description`.
  tags: ["autodocs"],
  decorators: [withTheme],
  // `VITE_DS_THEME=nature pnpm test:stories` runs the whole story suite (axe
  // included) under one theme; unset means Base.
  initialGlobals: {
    theme: isThemeName(import.meta.env.VITE_DS_THEME)
      ? import.meta.env.VITE_DS_THEME
      : "base",
    mode: "light",
  },
  globalTypes: {
    mode: {
      description: "Colour mode",
      toolbar: {
        title: "Mode",
        icon: "contrast",
        dynamicTitle: true,
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
          { value: "system", title: "System" },
        ],
      },
    },
    theme: {
      description: "Design-system theme",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        dynamicTitle: true,
        items: [
          { value: "base", title: "Base" },
          { value: "corporate", title: "Corporate" },
          { value: "nature", title: "Nature" },
          { value: "quirky", title: "Quirky" },
          { value: "aurora", title: "Aurora" },
        ],
      },
    },
  },
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
    viewport: {
      options: {
        narrow: {
          name: "Narrow 320px",
          styles: { width: "320px", height: "640px" },
        },
        desktop: {
          name: "Desktop 1280px",
          styles: { width: "1280px", height: "800px" },
        },
      },
    },
  },
};

export default preview;
