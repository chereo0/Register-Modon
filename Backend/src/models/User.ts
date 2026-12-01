import { model, Schema } from "mongoose";

export const ROLES = ["admin", "reception"] as const;
export type Role = (typeof ROLES)[number];

/** Staff accounts only; visitors never have one. */
const userSchema = new Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Excluded from queries unless asked for explicitly.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    active: { type: Boolean, required: true, default: true },
  },
  { strict: "throw", timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });

export const User = model("User", userSchema);
