import type { Metadata, Viewport } from "next";
import "./globals.css";
import { event } from "@/lib/event";

export const metadata: Metadata = {
  title: "2pegdown — Out of Office. Into the Night.",
  description: `Saturday, 19 December · ${event.timeLabel} · ${event.area} · ₹${event.price} entry · 18+ · venue reveal ${event.venueRevealLabel}`,
  applicationName: "2pegdown",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  openGraph: {
    title: "2pegdown — Out of Office. Into the Night.",
    description: `SAT 19 DEC · ${event.timeLabel} · ${event.area} · ₹${event.price} · 18+ · VENUE REVEAL ${event.venueRevealLabel.toUpperCase()}`,
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "2pegdown — Out of Office. Into the Night.",
    description: `SAT 19 DEC · ${event.timeLabel} · ${event.area} · ₹${event.price} · 18+ · VENUE REVEAL ${event.venueRevealLabel.toUpperCase()}`
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
