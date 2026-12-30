"use client";

import { authClient } from "./auth-client";

export function SignInButton() {
  return (
    <button
      type="button"
      onClick={() =>
        authClient.signIn.social({ provider: "google", callbackURL: "/admin" })
      }
      className="rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--os-surface-2)]"
    >
      Sign in with Google
    </button>
  );
}
