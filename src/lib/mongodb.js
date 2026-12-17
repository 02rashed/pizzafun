import { MongoClient } from "mongodb";

// Next.js-runtime MongoClient singleton for Better Auth, hardened for
// serverless instances (Vercel):
// - One client per warm instance, cached on globalThis (survives hot reload).
// - NEVER closed after a request.
// - Self-healing: if the initial connect() fails, the MongoDB driver closes
//   that client's topology itself (connect failure -> topology.close()), and
//   every later operation on it throws MongoTopologyClosedError forever.
//   ensureMongoEntry() detects that (failed connect promise, or a failed
//   ping on a stale entry) and replaces the entry with a fresh client, so a
//   transient cold-start network failure poisons at most one request, not
//   the whole warm instance. Connectivity is re-verified with a ping at
//   most once every 10 seconds per entry.
const uri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  "mongodb://localhost:27017/pizzahub";
const dbName = process.env.MONGODB_DATABASE || "pizzahub";

function createEntry() {
  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 60000,
    serverSelectionTimeoutMS: 15000,
    retryWrites: true,
  });
  const db = client.db(dbName);
  const promise = client.connect().then(() => db);
  // Prevent unhandled rejection when nobody awaits the entry yet;
  // ensureMongoEntry() still observes the rejection via entry.promise.
  promise.catch(() => {});
  return { client, db, promise, lastOkAt: 0 };
}

function currentEntry() {
  if (!globalThis.__pizzafunMongo) {
    globalThis.__pizzafunMongo = createEntry();
  }
  return globalThis.__pizzafunMongo;
}

async function replaceEntry(deadEntry) {
  await deadEntry.client.close().catch(() => {});
  const fresh = createEntry();
  globalThis.__pizzafunMongo = fresh;
  await fresh.promise;
  await fresh.db.command({ ping: 1 }, { timeoutMS: 5000 });
  fresh.lastOkAt = Date.now();
  return fresh;
}

async function ensureMongoEntryInner() {
  let entry = currentEntry();

  // Initial connect may have failed (driver closed that topology).
  try {
    await entry.promise;
  } catch {
    entry = await replaceEntry(entry);
    return entry;
  }

  // Topology may have closed since (freeze/thaw, transient failure).
  if (Date.now() - entry.lastOkAt > 10000) {
    try {
      await entry.db.command({ ping: 1 }, { timeoutMS: 5000 });
      entry.lastOkAt = Date.now();
    } catch {
      entry = await replaceEntry(entry);
    }
  }
  return entry;
}

export function ensureMongoEntry() {
  if (!globalThis.__pizzafunMongoEnsuring) {
    globalThis.__pizzafunMongoEnsuring = ensureMongoEntryInner().finally(() => {
      globalThis.__pizzafunMongoEnsuring = null;
    });
  }
  return globalThis.__pizzafunMongoEnsuring;
}

export const mongoClient = currentEntry().client;
export const db = currentEntry().db;

export async function getDb() {
  const entry = await ensureMongoEntry();
  return entry.db;
}
