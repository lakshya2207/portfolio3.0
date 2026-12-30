import type { Db } from "mongodb";

// SRS section 8.4: 3 submissions per day per salted IP hash, counted in the
// database (not in-memory, since Workers don't keep state between requests).
export const MAX_SUBMISSIONS_PER_DAY = 3;

export async function hashIp(ip: string): Promise<string> {
  const salt = process.env.IP_HASH_SALT;
  if (!salt) {
    throw new Error("IP_HASH_SALT is not set");
  }
  const bytes = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Cloudflare sets cf-connecting-ip on every request it proxies; x-forwarded-for
// is a fallback for local dev, where that header is absent.
export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) {
    return cfIp;
  }
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() ?? "unknown";
}

export async function isRateLimited(
  db: Db,
  collection: string,
  ipHash: string,
): Promise<boolean> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const count = await db
    .collection(collection)
    .countDocuments({ ipHash, createdAt: { $gte: since } });
  return count >= MAX_SUBMISSIONS_PER_DAY;
}
