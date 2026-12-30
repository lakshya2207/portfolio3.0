import { describe, expect, it } from "vitest";
import { collabSubmissionSchema } from "@/lib/schemas/collab";

function validSubmission(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    name: "Visitor",
    email: "visitor@example.com",
    type: "jam",
    idea: "I would love to jam on some music together sometime soon.",
    turnstileToken: "test-token",
    ...overrides,
  };
}

describe("collabSubmissionSchema", () => {
  it("accepts a minimal valid submission", () => {
    const result = collabSubmissionSchema.safeParse(validSubmission());
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ email: "not-an-email" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects an idea shorter than 20 characters", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ idea: "too short" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects an unknown type", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ type: "not-a-type" }),
    );
    expect(result.success).toBe(false);
  });

  it("accepts a budget when type is sketch", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ type: "sketch", budget: "$50-100" }),
    );
    expect(result.success).toBe(true);
  });

  it("rejects a budget when type isn't sketch", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ type: "jam", budget: "$50-100" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a non-https reference link", () => {
    const result = collabSubmissionSchema.safeParse(
      validSubmission({ reference: "http://example.com" }),
    );
    expect(result.success).toBe(false);
  });
});
