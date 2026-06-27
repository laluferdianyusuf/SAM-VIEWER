import logger from "../src/utils/logger";
import prisma from "../src/lib/prisma";

const MAX_RETRIES = 30;
const RETRY_DELAY_MS = 2000;

async function waitForDatabase(): Promise<void> {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      await prisma.$connect();
      logger.info("Database connection established");
      return;
    } catch (err) {
      logger.warn(
        {
          attempt,
          maxRetries: MAX_RETRIES,
          err: err instanceof Error ? err.message : String(err),
        },
        "Waiting for database"
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }

  throw new Error("Database not reachable after maximum retries");
}

async function main(): Promise<void> {
  await waitForDatabase();

  logger.info("Running Prisma migrations");
  const { execSync } = await import("child_process");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });

  logger.info("Starting SAM Amman backend");
  await import("../dist/index.js");
}

main().catch((err) => {
  logger.error({ err }, "Failed to start backend");
  process.exit(1);
});
