import { createAuthClient } from "better-auth/react";

// No baseURL: the client defaults to same-origin requests, which is all
// this admin page needs.
export const authClient = createAuthClient();
