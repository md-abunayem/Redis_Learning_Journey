import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");




//otp key generation
function otpKey(phone){
    return `otp:${phone}`;
}


app.post("/otp", async (req, res) => {
    const {phone} = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await redis.set(otpKey(phone), otp, "EX", 30); // Set OTP with a TTL of 30 seconds

    res.json({message: "OTP sent successfully", otp});
});


//verify otp
app.post("/verify-otp", async (req, res) => {
    const {phone, otp} = req.body;

    const storedOtp = await redis.get(otpKey(phone));

    if (storedOtp === otp) {
        await redis.del(otpKey(phone)); // Remove the OTP after successful verification
        res.json({message: "OTP verified successfully"});
    } else {
        res.status(400).json({message: "Invalid OTP"});
    }
});


//TTL verification endpoint
app.get("/otp/:phone/ttl", async (req, res) => {
    const phone = req.params.phone;

    const ttl = await redis.ttl(otpKey(phone));

    res.json({phone, ttl});
})

app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
});