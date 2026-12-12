import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_POLL_ID } from "@/lib/poll";
import {
  castPollVote,
  getAllPollSnapshots,
  getPollSnapshot,
  PollVoteError
} from "@/lib/poll-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const idSchema = z
  .string()
  .trim()
  .min(3)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/);

const voterIdSchema = z
  .string()
  .trim()
  .min(8)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/);

const voteSchema = z.object({
  pollId: idSchema.optional().default(DEFAULT_POLL_ID),
  optionId: idSchema,
  voterId: voterIdSchema
});

async function checkRateLimit(request: NextRequest) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return { limited: false };

  const [{ Redis }, { Ratelimit }] = await Promise.all([
    import("@upstash/redis"),
    import("@upstash/ratelimit")
  ]);
  const redis = new Redis({ url, token });
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "10 m"),
    prefix: "2pegdown:poll"
  });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const result = await limiter.limit(ip);
  return { limited: !result.success };
}

export async function GET(request: NextRequest) {
  try {
    const rawVoterId = request.nextUrl.searchParams.get("voterId");
    const parsedVoter = rawVoterId ? voterIdSchema.safeParse(rawVoterId) : null;
    const voterId = parsedVoter?.success ? parsedVoter.data : null;

    const all = request.nextUrl.searchParams.get("all") === "1";
    if (all) {
      const polls = await getAllPollSnapshots(voterId);
      return NextResponse.json({
        ok: true,
        polls,
        storage: polls[0]?.storage ?? (process.env.MONGODB_URI ? "mongodb" : "memory"),
        updatedAt: new Date().toISOString()
      });
    }

    const rawPollId = request.nextUrl.searchParams.get("pollId");
    const parsedPollId = rawPollId ? idSchema.safeParse(rawPollId) : null;
    if (rawPollId && !parsedPollId?.success) {
      return NextResponse.json({ error: "Invalid pollId." }, { status: 400 });
    }
    const pollId = parsedPollId?.success ? parsedPollId.data : DEFAULT_POLL_ID;

    const snapshot = await getPollSnapshot(pollId, voterId);
    if (!snapshot) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, ...snapshot });
  } catch (error) {
    console.error("2pegdown poll fetch error:", error);
    return NextResponse.json(
      { error: "Could not load the live poll right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = await checkRateLimit(request);
    if (rate.limited) {
      return NextResponse.json(
        { error: "Easy there—too many vote switches. Try again in a bit." },
        { status: 429 }
      );
    }

    const raw = await request.json();
    const parsed = voteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please pick a valid poll option." },
        { status: 400 }
      );
    }

    const { pollId, optionId, voterId } = parsed.data;
    const snapshot = await castPollVote(pollId, optionId, voterId);
    return NextResponse.json({ ok: true, ...snapshot });
  } catch (error) {
    if (error instanceof PollVoteError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("2pegdown poll vote error:", error);
    return NextResponse.json(
      { error: "Could not save your vote. Please try again." },
      { status: 500 }
    );
  }
}
