import { NextRequest, NextResponse } from "next/server";
import { MongoServerError, type WithId } from "mongodb";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { event } from "@/lib/event";
import { getSignupsCollection, type SignupDocument } from "@/lib/mongodb";

export const runtime = "nodejs";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(50),
  phone: z.string().regex(/^\+91[6-9]\d{9}$/),
  age: z.coerce.number().int().min(18),
  groupSize: z.number().int().refine((value) => [1, 2, 4, 5].includes(value)),
  interest: z.enum(["in", "curious"]),
  instagramHandle: z.string().trim().max(30).optional().default(""),
  area: z.enum(["Malad", "Goregaon", "Kandivali", "Borivali", "Andheri", "Bandra", "Other"]).optional().or(z.literal("")),
  source: z.enum(["Instagram", "A friend", "WhatsApp group", "Other"]).optional().or(z.literal("")),
  email: z.union([z.string().trim().email(), z.literal("")]).optional().default(""),
  consent: z.literal(true),
  futureEvents: z.boolean().default(false),
  utmSource: z.string().max(200).optional().default(""),
  utmMedium: z.string().max(200).optional().default(""),
  utmCampaign: z.string().max(200).optional().default(""),
  refCode: z.string().max(100).optional().default(""),
  honeypot: z.string().optional().default("")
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
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "2pegdown:signup"
  });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const result = await limiter.limit(ip);
  return { limited: !result.success };
}

export async function POST(request: NextRequest) {
  try {
    const rate = await checkRateLimit(request);
    if (rate.limited) {
      return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
    }

    const raw = await request.json();
    const parsed = signupSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check the form and try again.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const values = parsed.data;
    if (values.honeypot) {
      return NextResponse.json({ ok: true, alreadyOnList: false, referralCode: "" });
    }

    const signups = await getSignupsCollection();
    const phone = values.phone;
    const filter = { eventId: event.id, phone };
    const now = new Date();
    const referralCode = randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

    const fieldsToUpdate = {
      fullName: values.fullName,
      age: values.age,
      groupSize: values.groupSize,
      interestLevel: values.interest === "in" ? "I'm in, message me to pay" as const : "Interested, keep me posted" as const,
      instagramHandle: values.instagramHandle.replace(/^@/, ""),
      area: values.area || null,
      source: values.source || null,
      email: values.email || null,
      consentContact: values.consent,
      agreedHouseGuidelines: values.consent,
      futureEvents: values.futureEvents,
      utmSource: values.utmSource || null,
      utmMedium: values.utmMedium || null,
      utmCampaign: values.utmCampaign || null,
      refCode: values.refCode || null,
      updatedAt: now
    };

    let previousSignup: WithId<SignupDocument> | null = null;
    try {
      previousSignup = await signups.findOneAndUpdate(
        filter,
        {
          $set: fieldsToUpdate,
          $setOnInsert: {
            eventId: event.id,
            phone,
            referralCode,
            status: "New",
            createdAt: now
          }
        },
        { upsert: true, returnDocument: "before" }
      );
    } catch (error) {
      // A simultaneous first-time submission can race against the unique index.
      // If that happened, update the row that won the insert rather than losing the lead.
      if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
      const existing = await signups.findOne(filter);
      if (!existing) throw error;
      await signups.updateOne(filter, { $set: fieldsToUpdate });
      previousSignup = existing;
    }

    return NextResponse.json({
      ok: true,
      alreadyOnList: Boolean(previousSignup),
      referralCode: previousSignup?.referralCode || referralCode
    });
  } catch (error) {
    console.error("2pegdown signup error:", error);
    return NextResponse.json({ error: "Something went wrong. Your details are still on this screen—please try again." }, { status: 500 });
  }
}
