import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { configureMailer } from "./services/mailer.js";
import { connectDb, DB_HELP, describeDbError, disconnectDb, isDbReady } from "./db.js";

async function main() {
  const env = loadEnv();
  try {
    // Indexes are built automatically in development; in production run `npm run db:setup`.
    await connectDb(env.MONGODB_URI, { autoIndex: env.NODE_ENV !== "production" });
  } catch (error) {
    throw new Error(`Could not connect to MongoDB: ${describeDbError(error)}\n${DB_HELP}`);
  }

  console.log(configureMailer(env) ? "Email sending is ON" : "Email sending is OFF (set SMTP_USER and SMTP_PASS in .env)");

  const server = createApp({ isDbReady, trustProxy: env.TRUST_PROXY }).listen(env.PORT, env.HOST, (error) => {
    if (error) {
      console.error(`Could not listen on port ${env.PORT}: ${error.message}`);
      process.exit(1);
    }
    console.log(`API ready on http://${env.HOST}:${env.PORT} (database connected)`);
  });

  const stop = () => {
    server.close(() => void disconnectDb().finally(() => process.exit(0)));
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
