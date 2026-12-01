import mongoose from "mongoose";

// Ignore query fields that are not in the schema.
mongoose.set("strictQuery", true);

export async function connectDb(uri: string, options: { autoIndex: boolean }): Promise<void> {
  // minPoolSize keeps several connections open, so a request after a quiet moment does not wait for a new
  // TLS handshake to Atlas (1-3 seconds); the pool is also what lets parallel queries run at the same time.
  await mongoose.connect(uri, { autoIndex: options.autoIndex, serverSelectionTimeoutMS: 10_000, minPoolSize: 5, maxPoolSize: 20 });
}

export const isDbReady = () => mongoose.connection.readyState === mongoose.ConnectionStates.connected;

export const disconnectDb = () => mongoose.disconnect();

/** Error text safe to print: any user:password inside a connection string is removed. */
export function describeDbError(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error);
  return text.replace(/(mongodb(?:\+srv)?:\/\/)[^@\s]+@/g, "$1***@");
}

export const DB_HELP = [
  "Check that:",
  "  1. MONGODB_URI in Backend/.env has the right username and password",
  "     (special characters in the password must be URL-encoded, e.g. @ becomes %40);",
  "  2. this computer's IP address is allowed in Atlas > Network Access;",
  "  3. the cluster is running (not paused).",
].join("\n");
