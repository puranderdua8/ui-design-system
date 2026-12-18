import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TopBar } from "@/components/build/top-bar";

// Indexable from launch (S63). The shared view and the style guide opt out on their
// own pages: they show one person's design.
export const metadata: Metadata = {
  description:
    "Build a design system step by step: pick a look, choose colours and fonts, then share or download it.",
};

const BuildLayout = ({ children }: { children: ReactNode }) => (
  <>
    <TopBar />
    {children}
  </>
);

export default BuildLayout;
