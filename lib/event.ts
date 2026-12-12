export const event = {
  id: "2pegdown-2026-12-19",
  name: "2pegdown",
  dateLabel: "SAT 19 DEC",
  dateISO: "2026-12-19",
  timeLabel: "8 PM – 2 AM",
  startDateTime: "2026-12-19T20:00:00+05:30",
  endDateTime: "2026-12-20T02:00:00+05:30",
  area: "MALAD",
  city: "Mumbai",
  price: 999,
  ageLimit: 18,
  venueLabel: "Location stays secret until the reveal",
  venueRevealLabel: "5 nights before (Mon 14 Dec)",
  venueRevealShort: "14 DEC",
  venueRevealAudience: "confirmed guests in the 2pegdown hood",
  entryNote: "₹999 per person · non-refundable"
} as const;

export const eventConfig = {
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_URL ?? ""
};
