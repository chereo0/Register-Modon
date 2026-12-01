import { model, Schema } from "mongoose";
import { CATEGORIES, CATEGORY_IDS } from "../config/categories.js";

export const STATUSES = ["pending", "approved", "rejected"] as const;
export const EMAIL_KINDS = ["approved", "declined"] as const;
export const EMAIL_STATES = ["queued", "sending", "sent", "failed"] as const;

const fieldNames = [...new Set(CATEGORY_IDS.flatMap((id) => Object.keys(CATEGORIES[id].fields)))];
const REQUIRED = new Set(["fullName", "email", "mobile"]);

/** Only known form fields can be stored; anything else is rejected. */
const valuesSchema = new Schema(
  Object.fromEntries(
    fieldNames.map((name) => [
      name,
      { type: String, trim: true, maxlength: 300, required: REQUIRED.has(name), lowercase: name === "email" },
    ]),
  ),
  { _id: false, strict: "throw" },
);

/** Outgoing messages live inside the registration, so a decision and its email are saved in one write. */
const emailSchema = new Schema({
  kind: { type: String, enum: EMAIL_KINDS, required: true },
  state: { type: String, enum: EMAIL_STATES, required: true, default: "queued" },
  attempts: { type: Number, required: true, default: 0, min: 0 },
  queuedAt: { type: Date, required: true, default: () => new Date() },
  sentAt: Date,
  lastError: { type: String, maxlength: 500 },
});

const registrationSchema = new Schema(
  {
    /** Public invitation code, e.g. KT47 (older ones: MDN-GST-7K4Q9XPB). The frontend calls it `id`. */
    ref: { type: String, required: true, immutable: true, match: /^(?:[A-Z]{2}\d{2}|MDN-[A-Z]{3}-[A-Z0-9]{8})$/ },
    category: { type: String, enum: CATEGORY_IDS, required: true, immutable: true },
    values: { type: valuesSchema, required: true },
    sessionLabel: { type: String, maxlength: 200 },
    status: { type: String, enum: STATUSES, required: true, default: "pending" },
    submittedAt: { type: Date, required: true, default: () => new Date(), immutable: true },
    decidedAt: Date,
    decidedBy: { type: Schema.Types.ObjectId, ref: "User" },
    declineReason: { type: String, trim: true, maxlength: 300 },
    checkedInAt: Date,
    checkedInBy: { type: Schema.Types.ObjectId, ref: "User" },
    checkedOutAt: Date,
    checkedOutBy: { type: Schema.Types.ObjectId, ref: "User" },
    emails: { type: [emailSchema], default: [] },
  },
  { strict: "throw", timestamps: true },
);

registrationSchema.index({ ref: 1 }, { unique: true });
// One pending or approved registration per email in each category; a declined person may apply again.
registrationSchema.index(
  { category: 1, "values.email": 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["pending", "approved"] } } },
);
registrationSchema.index({ status: 1, submittedAt: -1 });
registrationSchema.index({ checkedInAt: -1 }, { sparse: true });
registrationSchema.index({ "emails.state": 1 });

export const Registration = model("Registration", registrationSchema);
