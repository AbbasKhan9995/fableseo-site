import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/dm-sans/standard.css";
import "@fontsource-variable/dm-sans/standard-italic.css";
import "./globals.css";
import "@/styles/base.css";
import "@/styles/scene.css";
import "@/styles/orbit.css";

export const metadata: Metadata = {
  title: {
    default: "FableSEO — Search growth, told in plain English",
    template: "%s · FableSEO",
  },
  description:
    "FableSEO turns search data into one living scene: keyword clusters in orbit, crawl health as a tightening ring and content velocity as a growing trail.",
  applicationName: "FableSEO",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07090F",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
