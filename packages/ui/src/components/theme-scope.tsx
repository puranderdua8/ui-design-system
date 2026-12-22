"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Slot } from "@radix-ui/react-slot";
import { Provider as DirectionPrimitive } from "@radix-ui/react-direction";
import type { CSSProperties, ReactNode } from "react";
import { warnOnce } from "@/lib/deprecate";
import type { ElementProps } from "@/lib/types";

export type TextDirection = "ltr" | "rtl";

/** Colour mode of a subtree; `system` follows `prefers-color-scheme`. */
export type ThemeMode = "light" | "dark" | "system";

/** How tight a subtree is; `comfortable` is the default. */
export type ThemeDensity = "compact" | "comfortable" | "spacious";

type Vars = Record<string, string | number>;

type ScopeValue = {
  theme: string;
  /** The inline style the scope puts on its element. */
  style: Vars;
  mode: ThemeMode | undefined;
  density: ThemeDensity | undefined;
  /** Written to `data-ds-scope`, which the theme CSS reads. */
  kind: "light" | "dual";
};

// Without `darkVars` the scope is light and writes `vars` as they are. With
// them it writes both values of each role that dark changes under the private
// names the theme CSS reads, and leaves the role itself to the CSS, so that a
// `data-ds-mode` on the scope or around it can choose.
//
// A light-only scope writes its colour roles under both private names too: a
// `data-ds-mode` element inside it reads them, and would otherwise take the
// colours of the theme around the scope.
const COLOUR = /^(#|rgb)/;
// A pattern, not a string: the playground check reads string literals in the
// built files as class names.
const ROLE = /^--ds-(?!color-)/;
const scopeStyle = (vars: Vars, darkVars: Vars | undefined): Vars => {
  if (!darkVars) {
    const style: Vars = { colorScheme: "light", ...vars };
    for (const [name, value] of Object.entries(vars)) {
      if (!ROLE.test(name)) continue;
      if (typeof value !== "string" || !COLOUR.test(value)) continue;
      const role = name.slice("--ds-".length);
      style[`--_ds-light-${role}`] = value;
      style[`--_ds-dark-${role}`] = value;
    }
    return style;
  }
  const style: Vars = { ...vars };
  for (const [name, value] of Object.entries(darkVars)) {
    const light = vars[name];
    // A primitive that only dark uses has no light value to switch with.
    if (light === undefined) {
      style[name] = value;
      continue;
    }
    const role = name.slice("--ds-".length);
    style[`--_ds-light-${role}`] = light;
    style[`--_ds-dark-${role}`] = value;
    delete style[name];
  }
  return style;
};

// The nearest ThemeScope's theme name, style, mode and density, for ScopedPortal.
const ScopeContext = React.createContext<ScopeValue | null>(null);

// The nearest explicit direction (a DirectionProvider or a ThemeScope `dir`).
// Radix's own context cannot tell "ltr, chosen" from "ltr, the default", and
// ScopedPortal must only write a `dir` attribute that somebody chose.
const DirectionContext = React.createContext<TextDirection | undefined>(
  undefined,
);

const subscribe = () => () => {};
const getBody = () => document.body;
const getServerBody = () => null;

/**
 * The element a portal renders into: `document.body` in the browser, and `null`
 * while rendering on the server or hydrating. `null` means "not available yet,
 * render no portal"; it never means "no ThemeScope". Overlays no longer portal
 * into a `ThemeScope` (D-091): they portal to `body` and `ScopedPortal`
 * re-applies the scope, so an ancestor with `overflow` or `transform` cannot
 * clip them. An explicit `container` prop on a portal component wins.
 */
export const usePortalContainer = (): HTMLElement | null =>
  React.useSyncExternalStore(subscribe, getBody, getServerBody);

export type ScopedPortalProps = {
  children: ReactNode;
  /** Element to portal into. Defaults to `document.body`; an explicit value wins. */
  container?: HTMLElement | null | undefined;
  /**
   * Put the scope on the single child element (which must accept `className`,
   * `style`, `dir` and `data-*`) instead of a wrapper. Use it when the child is
   * itself the surface, as `SelectContent` does; the default wrapper uses
   * `display: contents`.
   */
  asChild?: boolean;
};

/**
 * Portals its children to `document.body` (or `container`) and re-applies what
 * a portal loses by leaving the tree: the nearest `ThemeScope`'s `data-ds-theme`,
 * `data-ds-mode`, `data-ds-density` and resolved vars, its text direction, and the raised surface tone
 * (`ds-tone-raised`), because overlays are raised surfaces. The enclosing
 * Section or Banner tone is deliberately not carried over: a list that opens
 * from a dark band is still a light, raised layer.
 *
 * Renders nothing on the server and during hydration (`usePortalContainer` is
 * `null` there). Use it for every overlay (Select today; Dialog, Tooltip and
 * Toast later) and for your own portals.
 */
export const ScopedPortal = ({
  children,
  container,
  asChild = false,
}: ScopedPortalProps) => {
  const body = usePortalContainer();
  const scope = React.use(ScopeContext);
  const dir = React.use(DirectionContext);
  const target = container ?? body;
  if (!target) return null;

  const scopeProps = {
    "data-slot": "scoped-portal",
    "data-ds-theme": scope?.theme,
    "data-ds-scope": scope?.kind,
    "data-ds-mode": scope?.mode,
    "data-ds-density": scope?.density,
    dir,
    style: scope?.style as CSSProperties | undefined,
  };

  return createPortal(
    asChild ? (
      <Slot {...scopeProps} className="ds-tone-raised">
        {children}
      </Slot>
    ) : (
      <div {...scopeProps} className="contents ds-tone-raised">
        {children}
      </div>
    ),
    target,
  );
};

export type DirectionProviderProps = {
  dir: TextDirection;
  children: ReactNode;
};

/**
 * Tells Radix-based components (Tabs, RadioGroup, Select) which way the page
 * reads, so arrow keys follow it. Radix assumes `ltr` unless it is told, even
 * on a page with `<html dir="rtl">`. It does not set a `dir` attribute: put
 * that on the element too, or use `ThemeScope`'s `dir`, which does both.
 */
export const DirectionProvider = ({
  dir,
  children,
}: DirectionProviderProps) => (
  <DirectionPrimitive dir={dir}>
    <DirectionContext value={dir}>{children}</DirectionContext>
  </DirectionPrimitive>
);

export type ThemeScopeProps = Omit<ElementProps<"div">, "style" | "dir"> & {
  /** Theme name, written to `data-ds-theme` (for example `nature`). */
  theme: string;
  /** The theme's resolved var map: `vars` from `@puranderdua/ui/themes/<name>.json`. */
  vars: Record<string, string | number>;
  /**
   * The theme's dark values: `dark.vars` from the same JSON. With them the scope
   * can be dark, and follows a `data-ds-mode` set on it or around it. Needs the
   * CSS of a theme (`themes/<name>.css`) on the page. Without them it is light.
   */
  darkVars?: Record<string, string | number> | undefined;
  /**
   * Colour mode, written to `data-ds-mode`. Needs `darkVars`. Omit it to
   * inherit the mode around the scope.
   */
  mode?: ThemeMode | undefined;
  /**
   * Density of the scope, written to `data-ds-density`. Omit it to inherit the
   * density around the scope.
   */
  density?: ThemeDensity | undefined;
  /**
   * Text direction of the scope. Sets the `dir` attribute and tells Radix
   * components (see `DirectionProvider`). Omit it to inherit the page.
   */
  dir?: TextDirection;
  style?: CSSProperties;
};

/**
 * Applies a theme's resolved vars to its own element. Overlays opened inside it
 * portal to `document.body` and re-apply the scope there (`ScopedPortal`), so
 * they keep the theme without being clipped by the scope's ancestors.
 */
export const ThemeScope = ({
  theme,
  vars,
  darkVars,
  mode,
  density,
  dir,
  style,
  children,
  ...props
}: ThemeScopeProps) => {
  const parent = React.use(ScopeContext);
  if (mode && mode !== "light" && !darkVars)
    warnOnce(
      "theme-scope-mode",
      "ThemeScope `mode` needs `darkVars` (`dark.vars` from the theme JSON); the scope stays light.",
    );
  const own = scopeStyle(vars, darkVars);
  const kind = darkVars ? "dual" : "light";
  return (
    <div
      {...props}
      dir={dir}
      data-slot="theme-scope"
      data-ds-theme={theme}
      data-ds-scope={kind}
      data-ds-mode={mode}
      data-ds-density={density}
      style={{ ...own, ...style }}
    >
      {/* A portal leaves this element, so it needs the mode and density set
          further out. */}
      <ScopeContext
        value={{
          theme,
          style: own,
          mode: mode ?? parent?.mode,
          density: density ?? parent?.density,
          kind,
        }}
      >
        {dir ? (
          <DirectionProvider dir={dir}>{children}</DirectionProvider>
        ) : (
          children
        )}
      </ScopeContext>
    </div>
  );
};
