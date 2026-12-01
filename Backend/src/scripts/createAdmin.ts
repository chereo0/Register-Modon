/**
 * Creates the dashboard account from ADMIN_EMAIL and ADMIN_PASSWORD in .env, or resets its password.
 * Only a hash of the password is saved. Run: npm run user:admin
 */
import { z } from "zod";
import { loadEnv } from "../config/env.js";
import { connectDb, DB_HELP, describeDbError, disconnectDb } from "../db.js";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";
import { hashPassword } from "../services/passwords.js";

const account = z.object({
  ADMIN_EMAIL: z.email({ error: "must be an email address" }).max(120),
  ADMIN_PASSWORD: z.string({ error: "is required" }).min(8, "needs at least 8 characters"),
});

async function main() {
  const env = loadEnv();
  const input = account.safeParse(process.env);
  if (!input.success) {
    throw new Error(`Set these in Backend/.env:\n${input.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  }
  try {
    await connectDb(env.MONGODB_URI, { autoIndex: false });
  } catch (error) {
    throw new Error(`Could not connect to MongoDB: ${describeDbError(error)}\n${DB_HELP}`);
  }
  try {
    await User.createIndexes();
    await Session.createIndexes();
    const email = input.data.ADMIN_EMAIL.toLowerCase();
    const user = await User.findOneAndUpdate(
      { email },
      { email, name: "فريق التسجيل", role: "admin", active: true, passwordHash: await hashPassword(input.data.ADMIN_PASSWORD) },
      { upsert: true, returnDocument: "after", runValidators: true },
    );
    // anyone signed in with the old password has to sign in again
    await Session.deleteMany({ user: user._id });
    console.log(`Admin account saved: ${email}`);
  } finally {
    await disconnectDb();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
