import { NextRequest } from "next/server";
import { z } from "zod";
import { DEFAULT_POLL_ID } from "@/lib/poll";
import {
  getPollSnapshot,
  subscribePollUpdates,
  type PollBroadcastPayload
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

export async function GET(request: NextRequest) {
  const rawPollId = request.nextUrl.searchParams.get("pollId");
  const parsedPollId = rawPollId ? idSchema.safeParse(rawPollId) : null;
  const pollId = parsedPollId?.success ? parsedPollId.data : DEFAULT_POLL_ID;

  const rawVoterId = request.nextUrl.searchParams.get("voterId");
  const parsedVoter = rawVoterId ? voterIdSchema.safeParse(rawVoterId) : null;
  const voterId = parsedVoter?.success ? parsedVoter.data : null;

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      let lastSignature = "";

      const sendEvent = (eventName: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          cleanup();
        }
      };

      const sendSnapshot = (payload: PollBroadcastPayload) => {
        const signature = JSON.stringify({
          counts: payload.counts,
          totalVotes: payload.totalVotes,
          storage: payload.storage
        });
        if (signature === lastSignature) return;
        lastSignature = signature;
        sendEvent("poll-update", payload);
      };

      const unsubscribe = subscribePollUpdates(pollId, (payload) => {
        sendSnapshot(payload);
      });

      const syncInterval = setInterval(async () => {
        if (closed) return;
        try {
          const snapshot = await getPollSnapshot(pollId, null);
          if (snapshot) {
            sendSnapshot({
              pollId: snapshot.poll.pollId,
              counts: snapshot.counts,
              totalVotes: snapshot.totalVotes,
              storage: snapshot.storage,
              updatedAt: snapshot.updatedAt
            });
          }
        } catch {
          // Keep stream alive across transient read errors.
        }
      }, 3000);

      const pingInterval = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": keep-alive\n\n"));
        } catch {
          cleanup();
        }
      }, 15000);

      // Cap individual SSE stream lifetime safely under serverless limits; EventSource auto-reconnects.
      const maxLifetimeTimer = setTimeout(() => {
        cleanup();
      }, 50000);

      const cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(syncInterval);
        clearInterval(pingInterval);
        clearTimeout(maxLifetimeTimer);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      };

      request.signal.addEventListener("abort", cleanup);

      try {
        const initial = await getPollSnapshot(pollId, voterId);
        if (initial) {
          lastSignature = JSON.stringify({
            counts: initial.counts,
            totalVotes: initial.totalVotes,
            storage: initial.storage
          });
          sendEvent("poll-update", {
            pollId: initial.poll.pollId,
            counts: initial.counts,
            totalVotes: initial.totalVotes,
            storage: initial.storage,
            userVote: initial.userVote,
            updatedAt: initial.updatedAt
          });
        } else {
          sendEvent("poll-error", { error: "Poll not found." });
          cleanup();
        }
      } catch {
        sendEvent("poll-error", { error: "Could not load live poll stream." });
        cleanup();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
