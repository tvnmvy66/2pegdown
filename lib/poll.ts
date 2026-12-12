import { event } from "@/lib/event";

export type PollAccent = "mint" | "lilac" | "lime";

export interface PollOption {
  id: string;
  number: string;
  title: string;
  tag: string;
  description: string;
  fitNote: string | null;
  accent: PollAccent;
}

export interface PollDefinition {
  pollId: string;
  eventId: string;
  badge: string;
  title: string;
  description: string;
  status: "open" | "closed";
  allowSwitch: boolean;
  sortOrder: number;
  options: readonly PollOption[];
}

export const DEFAULT_POLL_ID = "dress-code-2026-12-19";

export const POLL_OPTIONS = [
  {
    id: "y2k-cyber-futurist",
    number: "01",
    title: "Y2K Cyber Futurist Aesthetic",
    tag: "AFTER-HOURS DIGITAL",
    description:
      "A blend of late-nineties and early-two-thousands tech optimism meets dark, industrial grit. It merges sleek sci-fi textures with relaxed streetwear to create a sharp, after-hours digital vibe.",
    fitNote:
      "Keep it dark, sleek, and comfortable. Think chrome accents, leather, baby tees, baggy cargos, and technical outerwear. Aim for an effortless, after-hours look.",
    accent: "mint"
  },
  {
    id: "masked-mysterious",
    number: "02",
    title: "Masked & Mysterious",
    tag: "EYES COVERED",
    description:
      "An eye mask, half-face mask, or sunglasses paired with a sharp evening outfit already in the closet.",
    fitNote: null,
    accent: "lilac"
  },
  {
    id: "mismatched-chaos-chic",
    number: "03",
    title: "Mismatched / Chaos Chic",
    tag: "RULE BREAKER",
    description:
      "Intentionally clashing prints, odd socks, two different earrings, or a dressy top with relaxed bottoms.",
    fitNote: null,
    accent: "lime"
  },
  {
    id: "midnight-all-black",
    number: "04",
    title: "Midnight All-Black",
    tag: "DIM LIGHTING",
    description:
      "Effortless all-black outfits that suit a late-night party and look cohesive under dim lighting.",
    fitNote: null,
    accent: "mint"
  },
  {
    id: "streetwear-hoodies",
    number: "05",
    title: "Streetwear & Hoodies",
    tag: "LATE-NIGHT COMFORT",
    description:
      "Oversized hoodies, zip-ups, joggers, and sneakers—comfortable for moving around and late-night AC or breeze.",
    fitNote: null,
    accent: "lilac"
  },
  {
    id: "leather-edge",
    number: "06",
    title: "Leather & Edge",
    tag: "SHARP & MOODY",
    description:
      "Leather jackets, faux-leather overshirts, leather pants/skirts, or subtle leather accents over an everyday base—sharp, moody, and easy to layer.",
    fitNote: null,
    accent: "lime"
  },
  {
    id: "velvet-velour",
    number: "07",
    title: "Velvet & Velour",
    tag: "NIGHT TEXTURE",
    description:
      "Soft velvet or velour shirts, jackets, or lounge sets—rich texture for night lighting without needing heavy costumes or denim.",
    fitNote: null,
    accent: "mint"
  }
] as const satisfies readonly PollOption[];

export const POLL_DEFINITIONS: readonly PollDefinition[] = [
  {
    pollId: DEFAULT_POLL_ID,
    eventId: event.id,
    badge: "DRESS CODE POLL · 7 LOOKS",
    title: "Fit Poll",
    description:
      "You pick the room’s energy for Saturday, 19 December. Tap a look below to cast or switch your vote—no RSVP required to weigh in.",
    status: "open",
    allowSwitch: true,
    sortOrder: 1,
    options: POLL_OPTIONS
  }
];

export type PollOptionId = (typeof POLL_OPTIONS)[number]["id"];
export type PollCounts = Record<string, number>;

export interface PollSnapshot {
  poll: PollDefinition;
  counts: PollCounts;
  totalVotes: number;
  userVote: string | null;
  storage: "mongodb" | "memory";
  updatedAt: string;
}

export function createEmptyPollCounts(options: readonly PollOption[] = POLL_OPTIONS): PollCounts {
  const counts: PollCounts = {};
  for (const option of options) {
    counts[option.id] = 0;
  }
  return counts;
}

export function buildWhatsappPollText(
  title: string,
  options: readonly PollOption[] = POLL_OPTIONS
): string {
  return [
    `2pegdown ${title} (Sat 19 Dec):`,
    ...options.map((option) => `• ${option.title}`)
  ].join("\n");
}

export const WHATSAPP_POLL_TEXT = buildWhatsappPollText("Dress Code Poll", POLL_OPTIONS);
