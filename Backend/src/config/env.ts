import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z
    .string({ error: "is required" })
    .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://")
    .refine((v) => !/[<>]/.test(v), "still contains the <...> placeholders from .env.example")
    // Without a database name the driver silently uses one called "test".
    .refine((v) => /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(v), "must include a database name, e.g. .../modon_award?..."),
  // Number of reverse proxies in front of the API whose X-Forwarded-For may be believed.
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  PUBLIC_SITE_URL: z
    .url({ protocol: /^https?$/, error: "must be a full http(s) address" })
    .default("http://localhost:3000")
    .transform((v) => v.replace(/\/+$/, "")),
  // Email sending is off until SMTP_USER and SMTP_PASS are both set (emails then stay "queued").
  SMTP_HOST: z.string().min(1).default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

/** Validates settings at startup. The error names the variable but never prints its value. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source);
  if (result.success) return result.data;
  const problems = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Invalid settings (check Backend/.env):\n${problems.join("\n")}`);
}

/** Reads Backend/.env when present; real environment variables take priority. */
export function loadEnv(): Env {
  try {
    process.loadEnvFile(new URL("../../.env", import.meta.url));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return parseEnv(process.env);
}
