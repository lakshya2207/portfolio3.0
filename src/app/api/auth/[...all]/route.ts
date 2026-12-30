import { getAuth } from "@/lib/auth";
import { withDb } from "@/lib/db/mongo";

// A fresh auth instance per request, not better-auth's usual toNextJsHandler
// sugar over one shared instance — see the comment on getAuth() in
// src/lib/auth.ts for why.
async function handle(request: Request): Promise<Response> {
  return withDb((db) => getAuth(db).handler(request));
}

export const GET = handle;
export const POST = handle;
