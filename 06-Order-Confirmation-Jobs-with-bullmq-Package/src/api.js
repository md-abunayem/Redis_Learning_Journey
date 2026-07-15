import express from "express";
// import Redis from "ioredis";
import { emailQueue } from "./queue.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/welcome-email", async (req, res) => {
  const job = {
    to: req.body.to,
    body: req.body.body || "No Body",
    createdAt: new Date().toISOString(),
  };

  await emailQueue.add("welcome-email", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
  });

  res.jsonp({ queued: true, jobId: job.id, message: "Welcome email job added to queue" });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
