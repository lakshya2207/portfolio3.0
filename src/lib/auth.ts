import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import type { Db } from "mongodb";

// Cloudflare's TCP sockets (what a MongoClient rides on) must be opened
// inside a request handler and never cached at module scope or shared
// across requests — see src/lib/db/mongo.ts's withDb() and its comment.
// Better Auth's MongoDB adapter is built the opposite way: mongodbAdapter(db)
// wants one Db handed to it once, synchronously, when betterAuth({...}) is
// configured, with no documented per-request hook. So instead of building a
// single `auth` at module scope (which would need a module-scope Mongo
// connection), every caller builds a fresh betterAuth instance backed by a
// fresh, request-scoped Db from withDb. It's more setup per request than
// Better Auth's usual single-instance pattern, but it's the only way to
// honor both constraints together.
export function getAuth(db: Db) {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: mongodbAdapter(db, { transaction: false }),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      },
    },
  });
}
