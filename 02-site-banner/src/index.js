import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");


const BANNER_KEY = "app:banner";

app.post("/banner", async (req, res) => {
    await redis.set(BANNER_KEY, req.body.message || "Welcome to our site!");

    res.json({ message: "Banner updated successfully", success: true});
}); 


app.get("/banner", async (req, res) => {
    const message = await redis.get(BANNER_KEY);

    if(!message) {
        await redis.set(BANNER_KEY, "Welcome to our site!");
    }

    res.json({ message: message || "Welcome to our site!", success: true });
});


app.delete("/banner", async (req, res) => {
    await redis.del(BANNER_KEY);
    res.json({ message: "Banner deleted successfully", success: true });
});


app.get("/banner/exists", async (req, res) => {
    const exists = await redis.exists(BANNER_KEY);  //return 0 or 1

    // res.json({ exists: exists === 1, success: true });
    res.json({ exists: Boolean(exists), success: true });
});


app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});