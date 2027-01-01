import type { Metadata } from "next";
import { withDb } from "@/lib/db/mongo";
import { PostcardArt } from "@/components/apps/gallery/PostcardArt";
import type { Postcard } from "@/lib/schemas/postcard";
import type { CollabRequest } from "@/lib/schemas/collab";
import type { Visitor } from "@/lib/schemas/visitor";
import { getAdminSession } from "./require-admin";
import { SignInButton } from "./SignInButton";
import {
  approvePostcard,
  closeCollabRequest,
  deletePostcard,
  featurePostcard,
  markCollabReplied,
  rejectPostcard,
  unfeaturePostcard,
} from "./actions";

function formatDdMmYyyy(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd} ${mm} ${date.getFullYear()}`;
}

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

async function loadQueue() {
  return withDb(async (db) => {
    const postcards = await db
      .collection<Postcard>("postcards")
      .find({ status: "pending" })
      .sort({ createdAt: -1 })
      .toArray();
    // Postcards go live immediately on submission now (Turnstile is the only
    // gate); this is the owner's "delete it later if I want to" list.
    const approvedPostcards = await db
      .collection<Postcard>("postcards")
      .find({ status: "approved" })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    const collabRequests = await db
      .collection<CollabRequest>("collab_requests")
      .find({ status: "new" })
      .sort({ createdAt: -1 })
      .toArray();
    const visitors = await db
      .collection<Visitor>("visitors")
      .find({}, { projection: { ipHash: 0 } })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    return { postcards, approvedPostcards, collabRequests, visitors };
  });
}

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return (
      <main className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center text-[var(--os-fg)]">
        <h1 className="text-xl font-semibold">Admin</h1>
        <p className="text-sm text-[var(--os-fg-muted)]">
          Sign in with the owner&apos;s Google account to continue.
        </p>
        <SignInButton />
      </main>
    );
  }

  const { postcards, approvedPostcards, collabRequests, visitors } =
    await loadQueue();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-8 text-[var(--os-fg)]">
      <h1 className="text-2xl font-semibold">Admin</h1>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          Pending postcards ({postcards.length})
        </h2>
        {postcards.length === 0 && (
          <p className="text-sm text-[var(--os-fg-muted)]">
            Nothing waiting for review.
          </p>
        )}
        {postcards.map((postcard) => {
          const id = String(postcard._id);
          return (
            <div
              key={id}
              className="flex flex-col gap-3 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-4 sm:flex-row"
            >
              <PostcardArt
                drawing={postcard.drawing}
                className="h-40 w-full flex-shrink-0 rounded-md border border-[var(--os-border)] sm:w-60"
              />
              <div className="flex flex-1 flex-col gap-2 text-sm">
                <p className="font-medium">{postcard.name}</p>
                <p className="text-[var(--os-fg-muted)]">{postcard.message}</p>
                {postcard.link && (
                  <a
                    href={postcard.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    {postcard.link}
                  </a>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <form action={approvePostcard.bind(null, id)}>
                    <button className="rounded-md bg-[var(--os-accent)] px-3 py-1.5 text-xs font-medium text-[var(--os-accent-fg)]">
                      Approve
                    </button>
                  </form>
                  <form action={featurePostcard.bind(null, id)}>
                    <button className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-xs font-medium">
                      Feature
                    </button>
                  </form>
                  <form action={rejectPostcard.bind(null, id)}>
                    <button className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-xs font-medium">
                      Reject
                    </button>
                  </form>
                  <form action={deletePostcard.bind(null, id)}>
                    <button className="rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          Live postcards ({approvedPostcards.length})
        </h2>
        {approvedPostcards.length === 0 && (
          <p className="text-sm text-[var(--os-fg-muted)]">
            None published yet.
          </p>
        )}
        {approvedPostcards.map((postcard) => {
          const id = String(postcard._id);
          return (
            <div
              key={id}
              className="flex flex-col gap-3 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-4 sm:flex-row"
            >
              <PostcardArt
                drawing={postcard.drawing}
                className="h-40 w-full flex-shrink-0 rounded-md border border-[var(--os-border)] sm:w-60"
              />
              <div className="flex flex-1 flex-col gap-2 text-sm">
                <p className="font-medium">
                  {postcard.name}
                  {postcard.featured && (
                    <span className="ml-2 rounded-full bg-[var(--os-accent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--os-accent-fg)]">
                      Featured
                    </span>
                  )}
                </p>
                <p className="text-[var(--os-fg-muted)]">{postcard.message}</p>
                {postcard.link && (
                  <a
                    href={postcard.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    {postcard.link}
                  </a>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {postcard.featured ? (
                    <form action={unfeaturePostcard.bind(null, id)}>
                      <button className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-xs font-medium">
                        Unfeature
                      </button>
                    </form>
                  ) : (
                    <form action={featurePostcard.bind(null, id)}>
                      <button className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-xs font-medium">
                        Feature
                      </button>
                    </form>
                  )}
                  <form action={deletePostcard.bind(null, id)}>
                    <button className="rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600">
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          New collab requests ({collabRequests.length})
        </h2>
        {collabRequests.length === 0 && (
          <p className="text-sm text-[var(--os-fg-muted)]">No new requests.</p>
        )}
        {collabRequests.map((request) => {
          const id = String(request._id);
          return (
            <div
              key={id}
              className="flex flex-col gap-2 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-4 text-sm"
            >
              <p className="font-medium capitalize">
                {request.type} — {request.name}{" "}
                <span className="font-normal text-[var(--os-fg-muted)]">
                  ({request.email})
                </span>
              </p>
              <p className="text-[var(--os-fg-muted)]">{request.idea}</p>
              {request.timeline && <p>Timeline: {request.timeline}</p>}
              {request.budget && <p>Budget: {request.budget}</p>}
              {request.reference && (
                <a
                  href={request.reference}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {request.reference}
                </a>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                <form action={markCollabReplied.bind(null, id)}>
                  <button className="rounded-md bg-[var(--os-accent)] px-3 py-1.5 text-xs font-medium text-[var(--os-accent-fg)]">
                    Mark replied
                  </button>
                </form>
                <form action={closeCollabRequest.bind(null, id)}>
                  <button className="rounded-md border border-[var(--os-border)] px-3 py-1.5 text-xs font-medium">
                    Close
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          Recent visitors ({visitors.length})
        </h2>
        {visitors.length === 0 && (
          <p className="text-sm text-[var(--os-fg-muted)]">
            No one has typed their name on the lock screen yet.
          </p>
        )}
        {visitors.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm">
            {visitors.map((visitor) => (
              <li
                key={String(visitor._id)}
                className="flex items-center justify-between gap-2 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2"
              >
                <span className="font-medium">{visitor.name}</span>
                <span className="text-xs text-[var(--os-fg-muted)]">
                  {formatDdMmYyyy(new Date(visitor.createdAt))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
