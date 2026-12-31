import { z } from "zod";

// What the lock screen captures is a personalisation nicety, not a form
// (OsRoot/LockScreen: "never a gate"), so this stays frictionless — no
// Turnstile widget, no honeypot. hashIp + the existing daily rate limit are
// enough to keep the collection from being flooded.
export const visitorSubmissionSchema = z.object({
  name: z.string().trim().min(1).max(40),
});

export type VisitorSubmission = z.infer<typeof visitorSubmissionSchema>;

export interface Visitor {
  _id: string;
  name: string;
  ipHash: string;
  createdAt: Date;
}
