import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fable SEO — Eleven SEO services, told in plain English",
  description:
    "Freelance SEO for independent brands: site audit, technical, on-page, off-page, keyword research, semantic, local, content, schema and GEO SEO — with link building and press through Contextual Domain.",
  openGraph: {
    title: "Fable SEO — Eleven SEO services, told in plain English",
    description:
      "Freelance SEO for independent brands: eleven services, run in the order that pays. Audit, technical, content, local and AI-search visibility.",
    type: "website",
    siteName: "Fable SEO",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f6f1e7",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-paper text-ink antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
