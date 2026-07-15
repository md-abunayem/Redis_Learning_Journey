import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
const publisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/notifications", async (req, res) => {
  const notification = {
    title: req.body.title || "No Title",
    message: req.body.message || "No Message",
    createdAt: new Date().toISOString(),
  };

  await publisher.publish("notifications", JSON.stringify(notification));

  res
    .status(201)
    .json({ published: true, notification, message: "Notification published" });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
