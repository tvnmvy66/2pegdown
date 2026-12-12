import { EventEmitter } from "node:events";
import { MongoServerError } from "mongodb";
import { event } from "@/lib/event";
import { getPollsCollection, getPollVotesCollection, type PollDocument } from "@/lib/mongodb";
import {
  createEmptyPollCounts,
  DEFAULT_POLL_ID,
  POLL_DEFINITIONS,
  type PollCounts,
  type PollDefinition,
  type PollSnapshot
} from "@/lib/poll";

declare global {
  // Fallback vote store when MONGODB_URI is not configured in local dev/preview.
  // eslint-disable-next-line no-var
  var _memoryMultiPollVotes: Map<string, string> | undefined;
  // eslint-disable-next-line no-var
  var _pollsSeededPromise: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var _pollBroadcaster: EventEmitter | undefined;
}

function getMemoryVotes(): Map<string, string> {
  globalThis._memoryMultiPollVotes ??= new Map<string, string>();
  return globalThis._memoryMultiPollVotes;
}

function getBroadcaster(): EventEmitter {
  if (!globalThis._pollBroadcaster) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(200);
    globalThis._pollBroadcaster = emitter;
  }
  return globalThis._pollBroadcaster;
}

function sumCounts(counts: PollCounts): number {
  return Object.values(counts).reduce((total, count) => total + count, 0);
}

function toPollDefinition(doc: PollDocument): PollDefinition {
  return {
    pollId: doc.pollId,
    eventId: doc.eventId,
    badge: doc.badge,
    title: doc.title,
    description: doc.description,
    status: doc.status,
    allowSwitch: doc.allowSwitch,
    sortOrder: doc.sortOrder,
    options: doc.options
  };
}

export async function ensurePollsSeeded(): Promise<void> {
  if (!process.env.MONGODB_URI) return;

  globalThis._pollsSeededPromise ??= (async () => {
    const polls = await getPollsCollection();
    const now = new Date();
    await Promise.all(
      POLL_DEFINITIONS.map((def) =>
        polls.updateOne(
          { pollId: def.pollId },
          {
            $setOnInsert: {
              pollId: def.pollId,
              eventId: def.eventId,
              badge: def.badge,
              title: def.title,
              description: def.description,
              status: def.status,
              allowSwitch: def.allowSwitch,
              sortOrder: def.sortOrder,
              options: def.options.map((opt) => ({ ...opt })),
              createdAt: now,
              updatedAt: now
            }
          },
          { upsert: true }
        )
      )
    );
  })().catch((error: unknown) => {
    globalThis._pollsSeededPromise = undefined;
    throw error;
  });

  await globalThis._pollsSeededPromise;
}

async function listPolls(): Promise<{ polls: PollDefinition[]; storage: "mongodb" | "memory" }> {
  if (!process.env.MONGODB_URI) {
    return { polls: [...POLL_DEFINITIONS], storage: "memory" };
  }

  await ensurePollsSeeded();
  const collection = await getPollsCollection();
  const docs = await collection
    .find({ eventId: event.id })
    .sort({ sortOrder: 1, createdAt: 1 })
    .toArray();

  return {
    polls: docs.map(toPollDefinition),
    storage: "mongodb"
  };
}

async function findPoll(
  pollId: string
): Promise<{ poll: PollDefinition | null; storage: "mongodb" | "memory" }> {
  if (!process.env.MONGODB_URI) {
    const found = POLL_DEFINITIONS.find((item) => item.pollId === pollId) ?? null;
    return { poll: found, storage: "memory" };
  }

  await ensurePollsSeeded();
  const collection = await getPollsCollection();
  const doc = await collection.findOne({ pollId, eventId: event.id });
  return {
    poll: doc ? toPollDefinition(doc) : null,
    storage: "mongodb"
  };
}

async function readCountsForPoll(
  poll: PollDefinition,
  voterId: string | null,
  storage: "mongodb" | "memory"
): Promise<PollSnapshot> {
  const counts = createEmptyPollCounts(poll.options);
  const validIds = new Set(poll.options.map((opt) => opt.id));

  if (storage === "memory") {
    const store = getMemoryVotes();
    const prefix = `${poll.pollId}:`;
    for (const [key, optionId] of store.entries()) {
      if (key.startsWith(prefix) && validIds.has(optionId)) {
        counts[optionId] += 1;
      }
    }
    const rawUserVote = voterId ? store.get(`${poll.pollId}:${voterId}`) ?? null : null;
    const userVote = rawUserVote && validIds.has(rawUserVote) ? rawUserVote : null;

    return {
      poll,
      counts,
      totalVotes: sumCounts(counts),
      userVote,
      storage: "memory",
      updatedAt: new Date().toISOString()
    };
  }

  const votesCollection = await getPollVotesCollection();
  const [grouped, existingVote] = await Promise.all([
    votesCollection
      .aggregate<{ _id: string; count: number }>([
        { $match: { pollId: poll.pollId } },
        { $group: { _id: "$optionId", count: { $sum: 1 } } }
      ])
      .toArray(),
    voterId ? votesCollection.findOne({ pollId: poll.pollId, voterId }) : Promise.resolve(null)
  ]);

  for (const row of grouped) {
    if (validIds.has(row._id)) {
      counts[row._id] = row.count;
    }
  }

  const userVote =
    existingVote && validIds.has(existingVote.optionId) ? existingVote.optionId : null;

  return {
    poll,
    counts,
    totalVotes: sumCounts(counts),
    userVote,
    storage: "mongodb",
    updatedAt: new Date().toISOString()
  };
}

export async function getPollSnapshot(
  pollId: string = DEFAULT_POLL_ID,
  voterId: string | null = null
): Promise<PollSnapshot | null> {
  const { poll, storage } = await findPoll(pollId);
  if (!poll) return null;
  return readCountsForPoll(poll, voterId, storage);
}

export async function getAllPollSnapshots(
  voterId: string | null = null
): Promise<PollSnapshot[]> {
  const { polls, storage } = await listPolls();
  return Promise.all(polls.map((poll) => readCountsForPoll(poll, voterId, storage)));
}

export class PollVoteError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function castPollVote(
  pollId: string,
  optionId: string,
  voterId: string
): Promise<PollSnapshot> {
  const { poll, storage } = await findPoll(pollId);
  if (!poll) {
    throw new PollVoteError("Poll not found.", 404);
  }
  if (poll.status !== "open") {
    throw new PollVoteError("Voting for this poll is closed.", 409);
  }
  const validOption = poll.options.some((opt) => opt.id === optionId);
  if (!validOption) {
    throw new PollVoteError("Please pick a valid option.", 400);
  }

  if (storage === "memory") {
    const store = getMemoryVotes();
    const key = `${poll.pollId}:${voterId}`;
    if (!poll.allowSwitch && store.has(key)) {
      throw new PollVoteError("You have already voted in this poll.", 409);
    }
    store.set(key, optionId);
  } else {
    const votesCollection = await getPollVotesCollection();
    const filter = { pollId: poll.pollId, voterId };
    const now = new Date();

    if (!poll.allowSwitch) {
      const existing = await votesCollection.findOne(filter);
      if (existing) {
        throw new PollVoteError("You have already voted in this poll.", 409);
      }
    }

    try {
      await votesCollection.updateOne(
        filter,
        {
          $set: { optionId, updatedAt: now },
          $setOnInsert: {
            eventId: poll.eventId,
            pollId: poll.pollId,
            voterId,
            createdAt: now
          }
        },
        { upsert: true }
      );
    } catch (error) {
      if (!(error instanceof MongoServerError) || error.code !== 11000) throw error;
      await votesCollection.updateOne(filter, { $set: { optionId, updatedAt: now } });
    }
  }

  const snapshot = await readCountsForPoll(poll, voterId, storage);
  getBroadcaster().emit(`poll:${poll.pollId}`, {
    pollId: poll.pollId,
    counts: snapshot.counts,
    totalVotes: snapshot.totalVotes,
    storage: snapshot.storage,
    updatedAt: snapshot.updatedAt
  });
  return snapshot;
}

export interface PollBroadcastPayload {
  pollId: string;
  counts: PollCounts;
  totalVotes: number;
  storage: "mongodb" | "memory";
  updatedAt: string;
}

export function subscribePollUpdates(
  pollId: string,
  listener: (payload: PollBroadcastPayload) => void
): () => void {
  const emitter = getBroadcaster();
  const channel = `poll:${pollId}`;
  emitter.on(channel, listener);
  return () => {
    emitter.off(channel, listener);
  };
}
