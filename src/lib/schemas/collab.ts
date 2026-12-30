import { z } from "zod";

// SRS section 9: three choices, each sharing most fields; budget only
// makes sense for a commissioned sketch.
export const COLLAB_TYPES = ["reel", "sketch", "jam", "job"] as const;
export type CollabType = (typeof COLLAB_TYPES)[number];

const httpsUrl = z.url({ protocol: /^https$/ });

export const collabSubmissionSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.email(),
    type: z.enum(COLLAB_TYPES),
    idea: z.string().trim().min(20).max(1000),
    timeline: z.string().trim().max(200).optional(),
    budget: z.string().trim().max(100).optional(),
    reference: z.union([httpsUrl, z.literal("")]).optional(),
    honeypot: z.string().optional(),
    turnstileToken: z.string().min(1),
  })
  .refine((data) => data.type === "sketch" || !data.budget, {
    message: "Budget only applies to a sketch commission",
    path: ["budget"],
  });

export type CollabSubmission = z.infer<typeof collabSubmissionSchema>;

export const collabStatusSchema = z.enum(["new", "replied", "closed"]);
export type CollabStatus = z.infer<typeof collabStatusSchema>;

export interface CollabRequest {
  _id: string;
  type: CollabType;
  name: string;
  email: string;
  idea: string;
  timeline?: string;
  budget?: string;
  reference?: string;
  status: CollabStatus;
  ipHash: string;
  createdAt: Date;
}
