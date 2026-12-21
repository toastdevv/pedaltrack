import path from "node:path";
import nextEnv from "@next/env";
import postgres from "postgres";

const { loadEnvConfig } = nextEnv;

const projectDir = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(projectDir, "scripts");

const TARGETS = {
  schema: {
    label: "Schema (tables, indexes, triggers)",
    file: path.join(repoRoot, "schema.sql"),
  },
  data: {
    label: "Seed data & sequence resets",
    file: path.join(repoRoot, "data.sql"),
  },
};

const TABLES = [
  "customer",
  "category",
  "model",
  "bike_condition",
  "pickup_site",
  "rent_status",
  "bike",
  "rent",
  "payment",
  "repair",
];

function parseTargets(argv) {
  if (argv.length === 0) {
    return ["schema", "data"];
  }

  const invalid = argv.filter((arg) => !(arg in TARGETS));
  if (invalid.length > 0) {
    console.error(
      `Unknown target(s): ${invalid.join(", ")}. Expected: ${Object.keys(TARGETS).join(", ")}.`,
    );
    process.exit(1);
  }

  return argv;
}

const requestedTargets = parseTargets(process.argv.slice(2));

loadEnvConfig(projectDir);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Check your pedaltrack/.env file.");
  process.exit(1);
}

const sql = postgres(connectionString, {
  max: 1,
  connect_timeout: 10,
  onnotice: () => {},
});

try {
  for (const target of requestedTargets) {
    const { label, file } = TARGETS[target];
    console.log(`Running ${label} from ${path.relative(projectDir, file)}...`);

    await sql.begin(async (tx) => {
      await tx.file(file);
    });

    console.log(`Completed: ${target}`);
  }

  if (requestedTargets.includes("data")) {
    const counts = [];
    for (const table of TABLES) {
      const [{ count }] =
        await sql`SELECT COUNT(*)::int AS count FROM ${sql(table)}`;
      counts.push({ table, rows: count });
    }
    console.table(counts);
  }
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Database script failed: ${message}`);

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === "23505"
  ) {
    console.error(
      "Hint: data.sql inserts explicit primary keys. Run `npm run db:reset` to recreate the schema and re-seed from scratch.",
    );
  }

  process.exitCode = 1;
} finally {
  await sql.end();
}
