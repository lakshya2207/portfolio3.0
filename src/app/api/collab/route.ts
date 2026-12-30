import { withDb } from "@/lib/db/mongo";
import { notifyOwnerOfNewCollabRequest } from "@/lib/email";
import { getClientIp, hashIp, isRateLimited } from "@/lib/rate-limit";
import { collabSubmissionSchema } from "@/lib/schemas/collab";
import { verifyTurnstileToken } from "@/lib/turnstile";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = collabSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 },
    );
  }
  const data = parsed.data;

  // Same anti-spam shape as /api/postcards: a filled honeypot gets a normal
  // success with no DB write, Turnstile check, or email, so a bot can't tell.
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

  const limited = await withDb((db) =>
    isRateLimited(db, "collab_requests", ipHash),
  );
  if (limited) {
    return Response.json(
      { error: "You've reached today's limit — try again tomorrow." },
      { status: 429 },
    );
  }

  await withDb((db) =>
    db.collection("collab_requests").insertOne({
      type: data.type,
      name: data.name,
      email: data.email,
      idea: data.idea,
      timeline: data.timeline || undefined,
      budget: data.budget || undefined,
      reference: data.reference || undefined,
      status: "new",
      ipHash,
      createdAt: new Date(),
    }),
  );

  // SRS section 9: "Save to the database first, then email the owner. If
  // email fails, the request is still visible in admin" — so the request is
  // already saved by this point and a failed notification isn't fatal.
  try {
    await notifyOwnerOfNewCollabRequest(
      `${data.type}: ${data.idea.slice(0, 140)}`,
      `${new URL(request.url).origin}/admin`,
    );
  } catch {
    // swallow: see comment above
  }

  return Response.json({ ok: true });
}
