import { model, Schema } from "mongoose";

/** A signed-in staff member. Only a hash of the cookie token is stored. */
const sessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  { strict: "throw", versionKey: false },
);

sessionSchema.index({ tokenHash: 1 }, { unique: true });
// MongoDB removes expired sessions by itself.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = model("Session", sessionSchema);
