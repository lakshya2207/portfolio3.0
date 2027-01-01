import { describe, expect, it } from "vitest";
import {
  DEFAULT_POSTCARD_ACCENT,
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  MAX_ELEMENTS,
  postcardSubmissionSchema,
  utf8ByteLength,
} from "@/lib/schemas/postcard";

function validDrawing(elementCount = 1) {
  return {
    v: 1 as const,
    width: DRAWING_WIDTH,
    height: DRAWING_HEIGHT,
    elements: Array.from({ length: elementCount }, () => ({
      type: "stroke" as const,
      tool: "pen" as const,
      color: "#112233",
      size: 4,
      points: [[10, 10, 0.5]] as const,
    })),
  };
}

function validSubmission(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    name: "Visitor",
    message: "Hello from the gallery!",
    accentColor: DEFAULT_POSTCARD_ACCENT,
    drawing: validDrawing(),
    turnstileToken: "test-token",
    ...overrides,
  };
}

describe("postcardSubmissionSchema", () => {
  it("accepts a minimal valid submission", () => {
    const result = postcardSubmissionSchema.safeParse(validSubmission());
    expect(result.success).toBe(true);
  });

  it("rejects a name over 40 characters", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ name: "x".repeat(41) }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects an empty message", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ message: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a message over 240 characters", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ message: "x".repeat(241) }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a missing accent color", () => {
    const submission: Record<string, unknown> = validSubmission();
    delete submission.accentColor;
    const result = postcardSubmissionSchema.safeParse(submission);
    expect(result.success).toBe(false);
  });

  it("rejects an accent color outside the fixed palette", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ accentColor: "neon-green" }),
    );
    expect(result.success).toBe(false);
  });

  it("accepts an empty link", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ link: "" }),
    );
    expect(result.success).toBe(true);
  });

  it("accepts an https link", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ link: "https://example.com" }),
    );
    expect(result.success).toBe(true);
  });

  it("rejects a non-https link", () => {
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ link: "http://example.com" }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a stroke color that isn't #RRGGBB", () => {
    const drawing = validDrawing();
    drawing.elements[0].color = "red";
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ drawing }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a point outside the canvas bounds", () => {
    const drawing = validDrawing();
    // @ts-expect-error -- intentionally malformed for the test
    drawing.elements[0].points = [[DRAWING_WIDTH + 1, 10, 0.5]];
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ drawing }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects more than the max element count", () => {
    const drawing = validDrawing(MAX_ELEMENTS + 1);
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ drawing }),
    );
    expect(result.success).toBe(false);
  });

  it("rejects a drawing with the wrong version", () => {
    const drawing = { ...validDrawing(), v: 2 };
    const result = postcardSubmissionSchema.safeParse(
      validSubmission({ drawing }),
    );
    expect(result.success).toBe(false);
  });
});

describe("utf8ByteLength", () => {
  it("counts plain ASCII as 1 byte per character", () => {
    expect(utf8ByteLength("hello")).toBe(5);
  });

  it("counts a multi-byte character correctly", () => {
    expect(utf8ByteLength("é")).toBe(2);
  });
});
