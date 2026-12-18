import type { Metadata, Viewport } from "next";
// Fonts are bundled from npm so builds don't need network access.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finding Your Way: reading a topo map for the Needles",
  description:
    "A short interactive guide to reading topographic maps, framed as planning a backpacking trip to the Needles District of Canyonlands.",
};

export const viewport: Viewport = {
  themeColor: "#f4eee2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="topo-texture min-h-full">{children}</body>
    </html>
  );
}
