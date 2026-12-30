// TODO_OWNER: set NEXT_PUBLIC_SITE_URL once the real domain is live (SRS
// section 17). Falls back to a placeholder so builds never fail without it.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://TODO-OWNER-DOMAIN.example";
