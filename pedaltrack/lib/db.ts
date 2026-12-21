import postgres from "postgres";

const globalForDb = globalThis as typeof globalThis & {
  sql?: ReturnType<typeof postgres>;
};

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Check your .env file.");
}

const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME,
);
const isPooled = connectionString.includes("-pooler.");

export const sql =
  globalForDb.sql ??
  postgres(connectionString, {
    max: isServerless ? 1 : 10,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: !isPooled,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.sql = sql;
}
