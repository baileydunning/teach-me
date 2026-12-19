import type { Metadata, Viewport } from "next";
// Fonts are bundled from npm so builds don't need network access.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
// Offered in the display settings as an easier-to-read font.
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./globals.css";
import { NO_FLASH_SCRIPT } from "@/components/settings/noFlash";

export const metadata: Metadata = {
  title: "Finding Your Way: reading a topo map for the Needles",
  description:
    "A short interactive guide to reading topographic maps, framed as planning a backpacking trip to the Needles District of Canyonlands.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4eee2" },
    { media: "(prefers-color-scheme: dark)", color: "#121a16" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script below sets display-setting attributes on <html> before
    // React loads, so <html>'s own attributes are expected to differ.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
      </head>
      {/* Browser extensions (ColorZilla adds cz-shortcut-listen) can add
          attributes to <body> before React loads. This only silences that
          warning for <body>'s own attributes, not for its children. */}
      <body className="topo-texture min-h-full" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
