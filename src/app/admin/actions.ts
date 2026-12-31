"use server";

import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { withDb } from "@/lib/db/mongo";
import { getAdminSession } from "./require-admin";

// Every action re-checks the session itself (SRS section 10) rather than
// trusting that only the admin's own rendered UI could invoke it — a
// Server Action is a public POST endpoint to anyone who can reach it.
async function assertAdmin() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
}

export async function approvePostcard(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("postcards")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { status: "approved", reviewedAt: new Date() } },
      ),
  );
  revalidatePath("/admin");
}

export async function rejectPostcard(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("postcards")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { status: "rejected", reviewedAt: new Date() } },
      ),
  );
  revalidatePath("/admin");
}

export async function featurePostcard(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("postcards")
      .updateOne(
        { _id: new ObjectId(id) },
        {
          $set: { status: "approved", featured: true, reviewedAt: new Date() },
        },
      ),
  );
  revalidatePath("/admin");
}

export async function unfeaturePostcard(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("postcards")
      .updateOne({ _id: new ObjectId(id) }, { $set: { featured: false } }),
  );
  revalidatePath("/admin");
}

export async function deletePostcard(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db.collection("postcards").deleteOne({ _id: new ObjectId(id) }),
  );
  revalidatePath("/admin");
}

export async function markCollabReplied(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("collab_requests")
      .updateOne({ _id: new ObjectId(id) }, { $set: { status: "replied" } }),
  );
  revalidatePath("/admin");
}

export async function closeCollabRequest(id: string) {
  await assertAdmin();
  await withDb((db) =>
    db
      .collection("collab_requests")
      .updateOne({ _id: new ObjectId(id) }, { $set: { status: "closed" } }),
  );
  revalidatePath("/admin");
}
