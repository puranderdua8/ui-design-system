import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Consumer app", icons: { icon: "data:," } };

const Layout = ({ children }: { children: ReactNode }) => (
  <html lang="en">
    <body>{children}</body>
  </html>
);

export default Layout;
