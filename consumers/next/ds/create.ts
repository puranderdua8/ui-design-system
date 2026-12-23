"use client";

// The one file that imports Lit's server packages (spec 2.6, rules 2, 3 and 7).
// Hydration support must load before anything that imports lit.
import "@lit-labs/ssr-client/lit-element-hydrate-support.js";
import * as React from "react";
import { createComponent, type EventName } from "@lit/react";
import { wrapCreateElement } from "@lit-labs/ssr-react";

// Without this flag, properties are silently missing from the server's HTML.
if (typeof window === "undefined")
  (globalThis as { litSsrReactEnabled?: boolean }).litSsrReactEnabled = true;

export const react = {
  ...React,
  createElement: wrapCreateElement(React.createElement),
};

export { createComponent, type EventName };
