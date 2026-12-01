/** Checks the Atlas connection and creates the indexes. Safe to run again; deletes nothing. */
import { loadEnv } from "../config/env.js";
import { connectDb, DB_HELP, describeDbError, disconnectDb } from "../db.js";
import { AuditLog } from "../models/AuditLog.js";
import { Registration } from "../models/Registration.js";
import { Session } from "../models/Session.js";
import { User } from "../models/User.js";

async function main() {
  const env = loadEnv();
  try {
    await connectDb(env.MONGODB_URI, { autoIndex: false });
  } catch (error) {
    throw new Error(`Could not connect to MongoDB: ${describeDbError(error)}\n${DB_HELP}`);
  }
  try {
    for (const m of [Registration, User, Session, AuditLog]) {
      await m.createIndexes();
      const indexes = await m.collection.indexes();
      console.log(`${m.collection.collectionName}: ${indexes.length} indexes ready`);
    }
    console.log("Database is ready.");
  } finally {
    await disconnectDb();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
