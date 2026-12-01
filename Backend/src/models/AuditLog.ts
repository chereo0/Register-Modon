import { model, Schema } from "mongoose";

export const AUDIT_ACTIONS = ["login", "approve", "decline", "resend", "check-in", "check-out", "export"] as const;

/** Who did what and when. Holds references only, no visitor personal data. */
const auditLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, enum: AUDIT_ACTIONS, required: true },
    registrationRef: String,
    at: { type: Date, required: true, default: () => new Date() },
  },
  { strict: "throw", versionKey: false },
);

auditLogSchema.index({ at: -1 });
auditLogSchema.index({ registrationRef: 1, at: -1 });

export const AuditLog = model("AuditLog", auditLogSchema);
