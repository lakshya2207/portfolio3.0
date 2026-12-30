import { Resend } from "resend";

// TODO_OWNER: resend.dev is Resend's shared sandbox sender, usable without a
// verified domain. Once a custom domain is verified in the Resend dashboard,
// switch this to an address on it (e.g. notifications@your-domain.com).
const FROM_ADDRESS = "LakshyaOS <onboarding@resend.dev>";

export async function notifyOwnerOfNewPostcard(
  adminUrl: string,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!apiKey || !ownerEmail) {
    throw new Error("RESEND_API_KEY or OWNER_EMAIL is not set");
  }
  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: FROM_ADDRESS,
    to: ownerEmail,
    subject: "New postcard waiting for review",
    text: `A new postcard was submitted to the Visitors' Gallery.\n\nReview it: ${adminUrl}`,
  });
}

export async function notifyOwnerOfNewCollabRequest(
  summary: string,
  adminUrl: string,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!apiKey || !ownerEmail) {
    throw new Error("RESEND_API_KEY or OWNER_EMAIL is not set");
  }
  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: FROM_ADDRESS,
    to: ownerEmail,
    subject: "New collab request",
    text: `${summary}\n\nReview it: ${adminUrl}`,
  });
}
