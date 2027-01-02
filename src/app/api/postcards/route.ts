import { withDb } from "@/lib/db/mongo";
import { notifyOwnerOfNewPostcard } from "@/lib/email";
import { getClientIp, hashIp, isRateLimited } from "@/lib/rate-limit";
import {
  DEFAULT_POSTCARD_ACCENT,
  DEFAULT_POSTCARD_FONT,
  postcardSubmissionSchema,
  type Postcard,
} from "@/lib/schemas/postcard";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export async function GET(request: Request) {
  const cursor = new URL(request.url).searchParams.get("cursor");

  const docs = await withDb(async (db) => {
    const filter: Record<string, unknown> = { status: "approved" };
    if (cursor) {
      filter.createdAt = { $lt: new Date(cursor) };
    }
    return db
      .collection<Postcard>("postcards")
      .find(filter, { projection: { ipHash: 0 } })
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .toArray();
  });

  const items = docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    message: doc.message,
    link: doc.link,
    // Postcards written before this field existed still resolve to a real
    // palette color — never "none".
    accentColor: doc.accentColor ?? DEFAULT_POSTCARD_ACCENT,
    font: doc.font ?? DEFAULT_POSTCARD_FONT,
    drawing: doc.drawing,
    featured: doc.featured,
    createdAt: new Date(doc.createdAt).toISOString(),
  }));

  const nextCursor = docs.length === PAGE_SIZE ? items.at(-1)!.createdAt : null;

  return Response.json({ items, nextCursor });
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = postcardSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 },
    );
  }
  const data = parsed.data;

  // A real visitor never fills this in; a bot usually does. Responding with
  // the same success shape (no DB write, no Turnstile check, no email) gives
  // a bot nothing to distinguish from a real submission.
  if (data.honeypot) {
    return Response.json({ ok: true });
  }

  const clientIp = getClientIp(request);

  const verified = await verifyTurnstileToken(data.turnstileToken, clientIp);
  if (!verified) {
    return Response.json(
      { error: "Verification failed, try again." },
      { status: 400 },
    );
  }

  const ipHash = await hashIp(clientIp);

  const limited = await withDb((db) => isRateLimited(db, "postcards", ipHash));
  if (limited) {
    return Response.json(
      { error: "You've reached today's limit — try again tomorrow." },
      { status: 429 },
    );
  }

  await withDb((db) =>
    db.collection("postcards").insertOne({
      name: data.name,
      message: data.message,
      link: data.link || undefined,
      accentColor: data.accentColor,
      font: data.font,
      drawing: data.drawing,
      // Turnstile having passed is the only gate: the owner would rather see
      // it live immediately and delete it later than sit behind a review
      // queue. "approved" still lets /admin's existing moderation tools
      // (feature/delete) work unchanged on anything already in that status.
      status: "approved",
      featured: false,
      ipHash,
      createdAt: new Date(),
    }),
  );

  // The public site must keep working when email is down (AGENTS.md rule 6);
  // the postcard is already saved and public, so a failed notification isn't
  // fatal here — it's just how the owner finds out a new one landed.
  try {
    await notifyOwnerOfNewPostcard(`${new URL(request.url).origin}/admin`);
  } catch {
    // swallow: see comment above
  }

  return Response.json({ ok: true });
}
