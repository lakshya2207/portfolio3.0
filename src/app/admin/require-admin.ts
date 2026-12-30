import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { withDb } from "@/lib/db/mongo";

// Re-checked on every page load and every action — SRS section 10: "Every
// admin action re-checks the session on the server." Never trust that only
// the admin's own UI could have called a given action or rendered this page.
export async function getAdminSession() {
  const requestHeaders = await headers();
  return withDb(async (db) => {
    const session = await getAuth(db).api.getSession({
      headers: requestHeaders,
    });
    if (
      !session?.user?.email ||
      session.user.email !== process.env.ADMIN_EMAIL
    ) {
      return null;
    }
    return session;
  });
}
