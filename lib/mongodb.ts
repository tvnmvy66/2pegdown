import { MongoClient, type Collection, type Document } from "mongodb";

declare global {
  // Reuse the connection and index setup during Next.js development hot reloads.
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _signupIndexesPromise: Promise<void> | undefined;
}

export interface SignupDocument extends Document {
  eventId: string;
  fullName: string;
  phone: string;
  age: number;
  groupSize: number;
  interestLevel: "I'm in, message me to pay" | "Interested, keep me posted";
  instagramHandle: string;
  area: string | null;
  source: string | null;
  email: string | null;
  consentContact: boolean;
  futureEvents: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  refCode: string | null;
  referralCode: string;
  status: "New" | "Contacted" | "Paid" | "Attended" | "No-show";
  createdAt: Date;
  updatedAt: Date;
}

let productionClientPromise: Promise<MongoClient> | undefined;

async function getMongoClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured. Add your MongoDB Atlas connection string to .env.local.");
  }

  if (process.env.NODE_ENV !== "production") {
    globalThis._mongoClientPromise ??= new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000
    }).connect();
    return globalThis._mongoClientPromise;
  }

  productionClientPromise ??= new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000
  }).connect();
  return productionClientPromise;
}

export async function getSignupsCollection(): Promise<Collection<SignupDocument>> {
  const client = await getMongoClient();
  const databaseName = process.env.MONGODB_DB || "2pegdown";
  const collection = client.db(databaseName).collection<SignupDocument>("signups");

  globalThis._signupIndexesPromise ??= Promise.all([
    collection.createIndex(
      { eventId: 1, phone: 1 },
      { unique: true, name: "unique_event_phone" }
    ),
    collection.createIndex(
      { referralCode: 1 },
      { unique: true, name: "unique_referral_code" }
    ),
    collection.createIndex(
      { eventId: 1, status: 1 },
      { name: "event_status" }
    )
  ]).then(() => undefined).catch((error: unknown) => {
    globalThis._signupIndexesPromise = undefined;
    throw error;
  });

  await globalThis._signupIndexesPromise;
  return collection;
}
