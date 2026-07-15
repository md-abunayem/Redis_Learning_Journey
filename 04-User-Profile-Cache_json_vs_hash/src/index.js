import express from "express";
import Redis from "ioredis";
import { createClient } from "redis";

const app = express();

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

// const redis = createClient({
//   url: process.env.REDIS_URL || "redis://localhost:6379",
// });
// await redis.connect();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Object saved as json string
app.post("/user/:id/json", async (req, res) => {
  const userId = req.params.id;
  const userData = req.body;

  await redis.set(`user:${userId}:json`, JSON.stringify(userData));

  res
    .status(201)
    .json({ message: "User data saved as json successfully", savedAs: "json" });
});

//Get object saved as json string
app.get("/user/:id/json", async (req, res) => {
  const userId = req.params.id;

  const userData = await redis.get(`user:${userId}:json`);

  res.json({
    userId,
    user: userData ? JSON.parse(userData) : null,
    savedAs: "json",
  });
});

//Another way(Best way) to save object as hash

// code for ioredis package
app.post("/user/:id/hash", async (req, res) => {
  const userId = req.params.id;
  const userData = req.body;

  await redis.hset(`user:${userId}:hash`, userData);

  res
    .status(201)
    .json({ message: "User data saved as hash successfully", savedAs: "hash" });
});

// Get object saved as hash
app.get("/user/:id/hash", async (req, res) => {
  const userId = req.params.id;

  const userData = await redis.hgetall(`user:${userId}:hash`);

  res.json({ userId, user: userData, savedAs: "hash" });
});

//Some other methods
/**
 * 1. redis.set(key, value) - Sets a key-value pair in Redis.
 * 2. redis.get(key) - Retrieves the value associated with a key.
 * 3. redis.hset(key, field, value) - Sets a field-value pair in a hash.
 * 4. redis.hgetall(key) - Retrieves all field-value pairs in a hash.
 * 5. redis.del(key) - Deletes a key from Redis.
 * 6. redis.exists(key) - Checks if a key exists in Redis.
 * 7. redis.hdel(key, field) - Deletes a field from a hash.
 * 8. redis.hget(key, field) - Retrieves the value of a specific field in a hash.
 * 9. redis.hkeys(key) - Retrieves all field names in a hash.
 * 10. redis.hvals(key) - Retrieves all values in a hash.
 * 11. redis.expire(key, seconds) - Sets an expiration time for a key.
 * 12. redis.ttl(key) - Retrieves the remaining time to live for a key.
 */

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});

//Code for redis package

// app.post("/user/:id/hash", async (req, res) => {
//     const userId = req.params.id;
//     const userData = req.body;

//     await redis.hSet(`user:${userId}:hash`, userData);

//     res.status(201).json({ message: "User data saved as hash successfully", savedAs: "hash" });
// });

// app.get("/user/:id/hash", async (req, res) => {
//     const userId = req.params.id;

//     const userData = await redis.hGetAll(`user:${userId}:hash`);

//     res.json({ userId, user: userData, savedAs: "hash" });
// });
