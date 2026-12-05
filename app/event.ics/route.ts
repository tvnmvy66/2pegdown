import { event } from "@/lib/event";

export function GET() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//2pegdown//Party//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}@2pegdown`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    "DTSTART;TZID=Asia/Kolkata:20261219T200000",
    "DTEND;TZID=Asia/Kolkata:20261220T020000",
    "SUMMARY:2pegdown",
    `DESCRIPTION:2pegdown party · ₹${event.price} entry · 18+ · ${event.venueLabel} · Shared with ${event.venueRevealAudience} ${event.venueRevealLabel}` ,
    "LOCATION:Malad\\, Mumbai",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="2pegdown-19-dec-2026.ics"',
      "Cache-Control": "public, max-age=3600"
    }
  });
}
