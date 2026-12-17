import { MongoClient } from "mongodb";

// Next.js-process-local MongoClient singleton for Better Auth.
// - One client per runtime process, cached on globalThis so Next.js hot
//   reload / repeated module evaluation does not create duplicate clients.
// - The connect() promise is cached; if it rejects, the cache entry is
//   cleared (only when it is still the active promise) so the next call can
//   retry with a fresh client instead of reusing a stale rejected promise.
// - The client is NEVER closed after a request. Closing a shared pooled
//   client mid-process is what produces MongoTopologyClosedError.
const uri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  "mongodb://localhost:27017/pizzahub";
const dbName = process.env.MONGODB_DATABASE || "pizzahub";

function createEntry() {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 60000,
    serverSelectionTimeoutMS: 15000,
    retryWrites: true,
  });
  const db = client.db(dbName);
  const promise = client.connect().then(() => db);
  // Side-handler: clear the cache on failure without creating an unhandled
  // rejection for callers that await the same promise later.
  promise.catch(() => {
    if (globalThis.__pizzafunMongo?.promise === promise) {
      globalThis.__pizzafunMongo = null;
    }
  });
  return { client, db, promise };
}

if (!globalThis.__pizzafunMongo) {
  globalThis.__pizzafunMongo = createEntry();
}

export const mongoClient = globalThis.__pizzafunMongo.client;
export const db = globalThis.__pizzafunMongo.db;

export async function getDb() {
  const entry = globalThis.__pizzafunMongo || (globalThis.__pizzafunMongo = createEntry());
  return entry.promise;
}
