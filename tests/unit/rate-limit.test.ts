import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "mongodb";
import {
  getClientIp,
  hashIp,
  isRateLimited,
  MAX_SUBMISSIONS_PER_DAY,
} from "@/lib/rate-limit";

function fakeDb(count: number): Db {
  return {
    collection: () => ({
      countDocuments: () => Promise.resolve(count),
    }),
  } as unknown as Db;
}

describe("hashIp", () => {
  const originalSalt = process.env.IP_HASH_SALT;

  beforeEach(() => {
    process.env.IP_HASH_SALT = "test-salt";
  });

  afterEach(() => {
    process.env.IP_HASH_SALT = originalSalt;
  });

  it("is deterministic for the same IP and salt", async () => {
    const a = await hashIp("203.0.113.1");
    const b = await hashIp("203.0.113.1");
    expect(a).toBe(b);
  });

  it("differs for different IPs", async () => {
    const a = await hashIp("203.0.113.1");
    const b = await hashIp("203.0.113.2");
    expect(a).not.toBe(b);
  });

  it("never returns the raw IP", async () => {
    const hash = await hashIp("203.0.113.1");
    expect(hash).not.toContain("203.0.113.1");
  });

  it("throws if IP_HASH_SALT is unset", async () => {
    delete process.env.IP_HASH_SALT;
    await expect(hashIp("203.0.113.1")).rejects.toThrow();
  });
});

describe("getClientIp", () => {
  it("prefers cf-connecting-ip", () => {
    const request = new Request("https://example.com", {
      headers: {
        "cf-connecting-ip": "203.0.113.1",
        "x-forwarded-for": "198.51.100.1",
      },
    });
    expect(getClientIp(request)).toBe("203.0.113.1");
  });

  it("falls back to the first x-forwarded-for entry", () => {
    const request = new Request("https://example.com", {
      headers: { "x-forwarded-for": "198.51.100.1, 198.51.100.2" },
    });
    expect(getClientIp(request)).toBe("198.51.100.1");
  });

  it("returns 'unknown' with no IP headers at all", () => {
    const request = new Request("https://example.com");
    expect(getClientIp(request)).toBe("unknown");
  });
});

describe("isRateLimited", () => {
  it("allows a submission under the daily limit", async () => {
    const db = fakeDb(MAX_SUBMISSIONS_PER_DAY - 1);
    await expect(isRateLimited(db, "postcards", "hash")).resolves.toBe(false);
  });

  it("blocks a submission at the daily limit", async () => {
    const db = fakeDb(MAX_SUBMISSIONS_PER_DAY);
    await expect(isRateLimited(db, "postcards", "hash")).resolves.toBe(true);
  });

  it("queries only the last 24 hours", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
    let capturedFilter: Record<string, unknown> = {};
    const db = {
      collection: () => ({
        countDocuments: (filter: Record<string, unknown>) => {
          capturedFilter = filter;
          return Promise.resolve(0);
        },
      }),
    } as unknown as Db;

    await isRateLimited(db, "postcards", "hash");
    const createdAt = capturedFilter.createdAt as { $gte: Date };
    expect(createdAt.$gte.toISOString()).toBe("2025-12-31T12:00:00.000Z");
    vi.useRealTimers();
  });
});
