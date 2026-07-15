import redis from "ioredis";
import express from "express";

const app = express();

const redis = new redis(process.env.REDIS_URL || "redis://localhost:6379");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//incr method
app.post("/post/:id/view", async (req, res) => {
  const postId = req.params.id;

  const views = await redis.incr(`post:${postId}:views`);
  res.json({ views });
});

//increase a user's score in a leaderboard
app.post("/leaderboard/:userId/score", async (req, res) => {
  const { userId, points } = req.body;
  const score = await redis.zincrby("leaderboard", points, userId);

  res.json({ message: "Score updated", userId, score });
});

//get the top 10 users in the leaderboard
app.get("/leaderboard/top", async (req, res) => {
  const topUsers = await redis.zrevrange("leaderboard", 0, 9, "WITHSCORES");

  const leaderboard = [];

  for (let i = 0; i < topUsers.length; i += 2) {
    leaderboard.push({
      userId: topUsers[i],
      score: parseInt(topUsers[i + 1], 10),
    });
  }
  res.json({ topUsers: leaderboard });
});

//user's current rank in the leaderboard
app.get("/leaderboard/:userId/rank", async (req, res) => {
  const { userId } = req.params;
  const rank = await redis.zrevrank("leaderboard", userId);

  if (rank === null) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.json({ userId, rank });
});
