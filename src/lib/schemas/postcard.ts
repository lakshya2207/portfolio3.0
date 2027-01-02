import { z } from "zod";

// SRS section 8.1/8.3: 3:2 logical canvas, vector data only (no uploaded
// images), with hard server-side limits so a malicious payload can't bloat
// storage or the gallery render.
export const DRAWING_WIDTH = 900;
export const DRAWING_HEIGHT = 600;
export const MAX_ELEMENTS = 500;
export const MAX_POINTS_PER_STROKE = 2000;
export const MAX_PAYLOAD_BYTES = 200 * 1024;

export const STICKER_IDS = ["star", "heart", "smiley", "sparkle"] as const;
export type StickerId = (typeof STICKER_IDS)[number];

// A fixed soft-pastel/aesthetic palette (not a free color picker) so every
// postcard's text side stays legible and on-brand. Required, not optional: a
// postcard always has one of these, the first one by default. Each entry's
// `fg` is a pre-picked, hand-checked-for-contrast default text color for
// that background — not something a visitor chooses separately.
export const POSTCARD_ACCENT_IDS = [
  "peach",
  "mint",
  "sky",
  "lavender",
  "butter",
  "blush",
  "terracotta",
  "sage",
  "slate",
  "clay",
  "olive",
  "mauve",
] as const;
export type PostcardAccentId = (typeof POSTCARD_ACCENT_IDS)[number];

export const POSTCARD_ACCENTS: Record<
  PostcardAccentId,
  { label: string; bg: string; fg: string }
> = {
  peach: { label: "Peach", bg: "#fce4d6", fg: "#5c3a26" },
  mint: { label: "Mint", bg: "#d9f2e6", fg: "#215a44" },
  sky: { label: "Sky", bg: "#d9eaf7", fg: "#1f4e6e" },
  lavender: { label: "Lavender", bg: "#e6dff7", fg: "#4a3a70" },
  butter: { label: "Butter", bg: "#fbf3d9", fg: "#6b5a1e" },
  blush: { label: "Blush", bg: "#f7d9e8", fg: "#6e2f4d" },
  // Muted, dominant "aesthetic" tones rather than soft pastels.
  terracotta: { label: "Terracotta", bg: "#e3b8a0", fg: "#5c2e18" },
  sage: { label: "Sage", bg: "#c9d4b8", fg: "#39432a" },
  slate: { label: "Slate", bg: "#c2d1da", fg: "#293b44" },
  clay: { label: "Clay", bg: "#ddbdae", fg: "#522f23" },
  olive: { label: "Olive", bg: "#d4d6a8", fg: "#454a22" },
  mauve: { label: "Mauve", bg: "#d4bccb", fg: "#482c3f" },
};

export const DEFAULT_POSTCARD_ACCENT: PostcardAccentId = "peach";

// A small set of handwriting-style fonts, loaded once in layout.tsx as CSS
// variables, so the write step's text can look hand-penned rather than all
// looking like the same cursive everywhere.
export const POSTCARD_FONT_IDS = ["caveat", "patrick", "kalam", "shadows"] as const;
export type PostcardFontId = (typeof POSTCARD_FONT_IDS)[number];

export const POSTCARD_FONTS: Record<
  PostcardFontId,
  { label: string; cssVar: string }
> = {
  caveat: { label: "Caveat", cssVar: "--font-caveat" },
  patrick: { label: "Patrick Hand", cssVar: "--font-patrick" },
  kalam: { label: "Kalam", cssVar: "--font-kalam" },
  shadows: { label: "Shadows Into Light", cssVar: "--font-shadows" },
};

export const DEFAULT_POSTCARD_FONT: PostcardFontId = "caveat";

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a #RRGGBB color");

const point = z.tuple([
  z.number().min(0).max(DRAWING_WIDTH),
  z.number().min(0).max(DRAWING_HEIGHT),
  z.number().min(0).max(1),
]);

const strokeElementSchema = z.object({
  type: z.literal("stroke"),
  tool: z.enum(["pen", "eraser"]),
  color: hexColor,
  size: z.number().positive().max(100),
  points: z.array(point).min(1).max(MAX_POINTS_PER_STROKE),
});

const textElementSchema = z.object({
  type: z.literal("text"),
  x: z.number().min(0).max(DRAWING_WIDTH),
  y: z.number().min(0).max(DRAWING_HEIGHT),
  value: z.string().trim().min(1).max(240),
  color: hexColor,
  size: z.number().positive().max(200),
});

const stickerElementSchema = z.object({
  type: z.literal("sticker"),
  id: z.enum(STICKER_IDS),
  x: z.number().min(0).max(DRAWING_WIDTH),
  y: z.number().min(0).max(DRAWING_HEIGHT),
  scale: z.number().positive().max(10),
});

export const elementSchema = z.discriminatedUnion("type", [
  strokeElementSchema,
  textElementSchema,
  stickerElementSchema,
]);

export const drawingSchema = z.object({
  v: z.literal(1),
  width: z.literal(DRAWING_WIDTH),
  height: z.literal(DRAWING_HEIGHT),
  elements: z.array(elementSchema).max(MAX_ELEMENTS),
});

export type Drawing = z.infer<typeof drawingSchema>;
export type Element = z.infer<typeof elementSchema>;

// A UTF-16 JS string can be up to 3x its byte count once re-encoded (rare
// surrogate-pair-heavy text); measuring actual UTF-8 bytes is what the 200 KB
// limit in the spec means, since that's what gets stored.
export function utf8ByteLength(raw: string): number {
  return new TextEncoder().encode(raw).length;
}

const httpsUrl = z.url({ protocol: /^https$/ });

export const postcardSubmissionSchema = z.object({
  name: z.string().trim().min(1).max(40),
  message: z.string().trim().min(1).max(240),
  link: z.union([httpsUrl, z.literal("")]).optional(),
  accentColor: z.enum(POSTCARD_ACCENT_IDS),
  // Optional with a default so postcards submitted before this field existed
  // (and any test fixture that predates it) still parse.
  font: z.enum(POSTCARD_FONT_IDS).default(DEFAULT_POSTCARD_FONT),
  drawing: drawingSchema,
  // Anti-spam: a real visitor never fills this in; a bot usually does.
  // Checked by the submit handler, not treated as a validation error here,
  // so a bot gets a normal-looking "success" instead of a tell.
  honeypot: z.string().optional(),
  turnstileToken: z.string().min(1),
});

export type PostcardSubmission = z.infer<typeof postcardSubmissionSchema>;

export const postcardStatusSchema = z.enum(["pending", "approved", "rejected"]);
export type PostcardStatus = z.infer<typeof postcardStatusSchema>;

export interface Postcard {
  _id: string;
  name: string;
  message: string;
  link?: string;
  accentColor: PostcardAccentId;
  font: PostcardFontId;
  drawing: Drawing;
  status: PostcardStatus;
  featured: boolean;
  ipHash: string;
  createdAt: Date;
  reviewedAt?: Date;
}
