/** Read side of the dashboard: lists, counts, the email log and attendance. */
import { CATEGORY_IDS, type CategoryId } from "../config/categories.js";
import { Registration, STATUSES } from "../models/Registration.js";
import { toAdmin, type StoredEmail, type StoredRegistration } from "./serializers.js";

type Status = (typeof STATUSES)[number];

export interface ListOptions {
  category?: CategoryId;
  status?: Status;
  q?: string;
  page: number;
  limit: number;
}

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Category and free-text conditions. The text is matched literally, never as a pattern. */
function scope({ category, q }: { category?: CategoryId; q?: string }) {
  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = ["values.fullName", "values.email", "values.organization", "ref"].map((field) => ({ [field]: pattern }));
  }
  return filter;
}

async function statusCounts(filter: Record<string, unknown>) {
  const rows = await Registration.aggregate<{ _id: Status; n: number }>([{ $match: filter }, { $group: { _id: "$status", n: { $sum: 1 } } }]);
  const counts = { pending: 0, approved: 0, rejected: 0, all: 0 };
  for (const row of rows) {
    counts[row._id] = row.n;
    counts.all += row.n;
  }
  return counts;
}

export async function listRegistrations(options: ListOptions) {
  const base = scope(options);
  const filter = options.status ? { ...base, status: options.status } : base;
  const [docs, counts] = await Promise.all([
    Registration.find(filter)
      .sort({ submittedAt: -1, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .lean<StoredRegistration[]>(),
    statusCounts(base),
  ]);
  const total = options.status ? counts[options.status] : counts.all;
  return { items: docs.map(toAdmin), total, page: options.page, pages: Math.max(1, Math.ceil(total / options.limit)), counts };
}

export async function dashboardStats() {
  const [rows, waiting] = await Promise.all([
    Registration.aggregate<{ _id: { category: CategoryId; status: Status }; n: number; entered: number }>([
      {
        $group: {
          _id: { category: "$category", status: "$status" },
          n: { $sum: 1 },
          entered: { $sum: { $cond: [{ $ifNull: ["$checkedInAt", false] }, 1, 0] } },
        },
      },
    ]),
    Registration.find({ status: "pending" }).sort({ submittedAt: -1 }).limit(6).lean<StoredRegistration[]>(),
  ]);

  const empty = () => ({ total: 0, pending: 0, approved: 0, rejected: 0, checkedIn: 0 });
  const totals = empty();
  const byCategory = Object.fromEntries(CATEGORY_IDS.map((id) => [id, empty()])) as Record<CategoryId, ReturnType<typeof empty>>;
  for (const { _id, n, entered } of rows) {
    for (const bucket of [totals, byCategory[_id.category]]) {
      bucket.total += n;
      bucket[_id.status] += n;
      bucket.checkedIn += entered;
    }
  }
  return { ...totals, byCategory, recentPending: waiting.map(toAdmin) };
}

export async function emailLog({ page, limit }: { page: number; limit: number }) {
  const [result] = await Registration.aggregate<{
    items: (Omit<StoredRegistration, "emails"> & { emails: StoredEmail })[];
    total: { n: number }[];
  }>([
    { $unwind: "$emails" },
    { $sort: { "emails.queuedAt": -1, "emails._id": -1 } },
    { $facet: { items: [{ $skip: (page - 1) * limit }, { $limit: limit }], total: [{ $count: "n" }] } },
  ]);
  const total = result?.total[0]?.n ?? 0;
  return {
    items: (result?.items ?? []).map(({ emails: email, ...doc }) => ({
      id: String(email._id),
      kind: email.kind,
      state: email.state,
      queuedAt: email.queuedAt.toISOString(),
      ...(email.sentAt ? { sentAt: email.sentAt.toISOString() } : {}),
      ...(email.state === "failed" && email.lastError ? { lastError: email.lastError } : {}),
      registration: toAdmin(doc),
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

/** Everyone checked in at the gate, latest first (the dashboard exports this to Excel). */
export async function attendance(options: { category?: CategoryId; q?: string }) {
  const docs = await Registration.find({ ...scope(options), checkedInAt: { $ne: null } })
    .sort({ checkedInAt: -1 })
    .limit(10_000)
    .lean<StoredRegistration[]>();
  return docs.map(toAdmin);
}

export const findForAdmin = (ref: string) => Registration.findOne({ ref }).lean<StoredRegistration>();
