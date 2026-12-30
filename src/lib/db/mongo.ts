import { MongoClient, type Db } from "mongodb";

// Cloudflare Workers require TCP sockets (what the mongodb driver uses under
// the hood) to be opened inside a request handler, never at module scope,
// and they cannot be shared across requests — so every call connects and
// closes its own client rather than reusing one. Verified against the real
// Workers runtime (opennextjs-cloudflare preview) before building on it.
export async function withDb<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 1,
    serverSelectionTimeoutMS: 8000,
  });
  try {
    await client.connect();
    return await fn(client.db());
  } finally {
    await client.close();
  }
}
