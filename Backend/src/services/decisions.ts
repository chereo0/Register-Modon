/**
 * Staff decisions. Each one is a single conditional update, so two people acting at once cannot both
 * succeed, and the email is queued in the same write as the decision.
 */
import type { Types } from "mongoose";
import { Registration } from "../models/Registration.js";
import type { StoredRegistration } from "./serializers.js";

export type DecisionResult =
  | { ok: true; doc: StoredRegistration }
  | { ok: false; reason: "missing" | "state" | "duplicate" };

async function explainFailure(ref: string): Promise<DecisionResult> {
  return { ok: false, reason: (await Registration.exists({ ref })) ? "state" : "missing" };
}

export async function approve(ref: string, staff: Types.ObjectId): Promise<DecisionResult> {
  try {
    const doc = await Registration.findOneAndUpdate(
      { ref, status: { $in: ["pending", "rejected"] } },
      {
        $set: { status: "approved", decidedAt: new Date(), decidedBy: staff },
        $unset: { declineReason: 1 },
        $push: { emails: { kind: "approved" } },
      },
      { returnDocument: "after", runValidators: true },
    ).lean<StoredRegistration>();
    return doc ? { ok: true, doc } : explainFailure(ref);
  } catch (error) {
    // the same person already has another pending or approved request in this category
    if ((error as { code?: number }).code === 11000) return { ok: false, reason: "duplicate" };
    throw error;
  }
}

/** Someone who has already entered the event can no longer be declined. */
export async function decline(ref: string, reason: string, staff: Types.ObjectId): Promise<DecisionResult> {
  const doc = await Registration.findOneAndUpdate(
    { ref, status: { $in: ["pending", "approved"] }, checkedInAt: null },
    {
      $set: { status: "rejected", declineReason: reason, decidedAt: new Date(), decidedBy: staff },
      $push: { emails: { kind: "declined" } },
    },
    { returnDocument: "after", runValidators: true },
  ).lean<StoredRegistration>();
  return doc ? { ok: true, doc } : explainFailure(ref);
}

/** Queues the message that matches the current decision once more. */
export async function resend(ref: string): Promise<DecisionResult> {
  for (const [status, kind] of [["approved", "approved"], ["rejected", "declined"]] as const) {
    const doc = await Registration.findOneAndUpdate(
      { ref, status },
      { $push: { emails: { kind } } },
      { returnDocument: "after", runValidators: true },
    ).lean<StoredRegistration>();
    if (doc) return { ok: true, doc };
  }
  return explainFailure(ref);
}
