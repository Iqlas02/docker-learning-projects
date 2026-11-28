import { readFileSync } from "node:fs";
import express from "express";
import cors from "cors";
import { Queue } from "bullmq";
import Redis from "ioredis";
import pg from "pg";

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const redis = new Redis(
  process.env.REDIS_URL || "redis://redis:6379",
  { maxRetriesPerRequest: null }
);

const queue = new Queue("data-processing", {
  connection: redis,
});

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
  user: process.env.POSTGRES_USER || "processor",
  password: dbPassword,
});

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    await redis.ping();
    res.json({ status: "healthy", database: "connected", redis: "connected" });
  } catch (error) {
    res.status(503).json({ status: "unhealthy", error: error.message });
  }
});

app.post("/jobs", async (req, res) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Please provide non-empty text." });
    }

    const result = await pool.query(
      "INSERT INTO jobs (input_text, status) VALUES ($1, 'pending') RETURNING id",
      [text.trim()]
    );

    const databaseId = result.rows[0].id;

    const job = await queue.add("process-text", {
      databaseId,
      text: text.trim(),
    });

    res.status(201).json({
      id: databaseId,
      queueJobId: job.id,
      status: "pending",
      message: "Processing job submitted",
    });
  } catch (error) {
    console.error("Job submission failed:", error);
    res.status(500).json({ error: "Could not submit job." });
  }
});

app.get("/jobs", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, input_text, status, result, error, created_at, updated_at FROM jobs ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Could not fetch jobs:", error);
    res.status(500).json({ error: "Could not fetch jobs." });
  }
});

app.get("/jobs/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, input_text, status, result, error, created_at, updated_at FROM jobs WHERE id = $1",
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Job not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Could not fetch job." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Processing API running on port ${PORT}`);
});
