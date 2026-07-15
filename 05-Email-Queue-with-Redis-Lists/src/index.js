import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

const QUEUE_KEY = "queue:emails";

//Email queue
app.post("/emails", async (req, res) => {
  const job = {
    to: req.body.to,
    subject: req.body.subject || "No Subject",
    body: req.body.body || "No Body",
    createdAt: new Date().toISOString(),
  };

  await redis.lpush(QUEUE_KEY, JSON.stringify(job));

  res.status(201).json({ queued: true, job, message: "Email added to queue" });
});

//Get email queue(CONSUEM JOBS)
app.get("/emails", async (req, res) => {
  const rawJob = await redis.rpop(QUEUE_KEY);

  if (!rawJob) {
    return res.status(404).json({ message: "No emails in the queue" });
  }

  const job = JSON.parse(rawJob);

  //Simulate email sending process

  res.json({ queued: false, job, message: "Email removed from queue" });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
