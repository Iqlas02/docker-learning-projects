import { readFileSync } from "node:fs";
import { Worker } from "bullmq";
import Redis from "ioredis";
import pg from "pg";

const { Pool } = pg;

const redis = new Redis(
  process.env.REDIS_URL || "redis://redis:6379",
  { maxRetriesPerRequest: null }
);

const dbPassword = process.env.POSTGRES_PASSWORD_FILE
  ? readFileSync(process.env.POSTGRES_PASSWORD_FILE, "utf8")
  : process.env.POSTGRES_PASSWORD;

if (!dbPassword) {
  throw new Error("Database password not configured");
}
const pool = new Pool({
  host: process.env.DB_HOST || "database",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.POSTGRES_DB || "processingdb",
  user: process.env.POSTGRES_USER || "processor" ,
  password: dbPassword,
});

const worker = new Worker(
  "data-processing",
  async (job) => {
    const { text } = job.data;
    const result = {
      original: text,
      uppercase: text.toUpperCase(),
      characterCount: text.length,
      wordCount: text.trim().split(/\s+/).filter(Boolean).length,
    };

    await pool.query(
      `UPDATE jobs
       SET status = 'completed', result = $1, updated_at = NOW()
       WHERE id = $2`,
      [JSON.stringify(result), job.data.databaseId]
    );

    console.log(`Job ${job.id} completed`);
    return result;
  },
  { connection: redis, concurrency: 2 }
);

worker.on("completed", (job) => {
  console.log(`Completed job ${job.id}`);
});

worker.on("failed", async (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);

  if (job?.data?.databaseId) {
    await pool.query(
      `UPDATE jobs SET status = 'failed', error = $1, updated_at = NOW()
       WHERE id = $2`,
      [error.message, job.data.databaseId]
    );
  }
});

console.log("Background worker started");
