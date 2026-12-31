import { withDb } from "@/lib/db/mongo";
import { getClientIp, hashIp, isRateLimited } from "@/lib/rate-limit";
import { visitorSubmissionSchema } from "@/lib/schemas/visitor";

export const dynamic = "force-dynamic";

// Best-effort telemetry, not a form submission: the lock screen fires this
// without waiting on it (SRS risk table — signing in never depends on a
// network round trip), so every failure here is swallowed by the caller.
// No Turnstile, to match that same "never a gate" rule; the daily IP-hash
// limit is the only abuse guard, same as the postcard/collab endpoints.
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = visitorSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid name." }, { status: 400 });
  }

  const clientIp = getClientIp(request);
  const ipHash = await hashIp(clientIp);

  const limited = await withDb((db) => isRateLimited(db, "visitors", ipHash));
  if (limited) {
    return Response.json({ ok: true });
  }

  await withDb((db) =>
    db.collection("visitors").insertOne({
      name: parsed.data.name,
      ipHash,
      createdAt: new Date(),
    }),
  );

  return Response.json({ ok: true });
}
