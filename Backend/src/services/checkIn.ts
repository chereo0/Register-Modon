import type { Types } from "mongoose";
import { Registration } from "../models/Registration.js";
import type { StoredRegistration } from "./serializers.js";

export type CheckInResult = "ok" | "already" | "invalid";

/** Marks an approved visitor as entered. Only the first of two simultaneous scans gets "ok". */
export async function checkIn(ref: string, staff: Types.ObjectId) {
  const entered = await Registration.findOneAndUpdate(
    { ref, status: "approved", checkedInAt: null },
    { $set: { checkedInAt: new Date(), checkedInBy: staff } },
    { returnDocument: "after" },
  ).lean<StoredRegistration>();
  if (entered) return { result: "ok" as CheckInResult, doc: entered };
  const doc = await Registration.findOne({ ref }).lean<StoredRegistration>();
  const result: CheckInResult = doc?.status === "approved" && doc.checkedInAt ? "already" : "invalid";
  return { result, doc };
}

/** "not-in": approved but never scanned at the entrance. */
export type CheckOutResult = "ok" | "already" | "not-in" | "invalid";

/** Marks a visitor who is inside as left. Only the first of two simultaneous scans gets "ok". */
export async function checkOut(ref: string, staff: Types.ObjectId) {
  const left = await Registration.findOneAndUpdate(
    { ref, status: "approved", checkedInAt: { $ne: null }, checkedOutAt: null },
    { $set: { checkedOutAt: new Date(), checkedOutBy: staff } },
    { returnDocument: "after" },
  ).lean<StoredRegistration>();
  if (left) return { result: "ok" as CheckOutResult, doc: left };
  const doc = await Registration.findOne({ ref }).lean<StoredRegistration>();
  const result: CheckOutResult = doc?.status !== "approved" ? "invalid" : !doc.checkedInAt ? "not-in" : "already";
  return { result, doc };
}
