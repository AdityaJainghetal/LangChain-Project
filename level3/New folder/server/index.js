import express from "express";
import dotenv from "dotenv";

import mongoose from "mongoose";
import dns from "dns";
import User from "./modul/user.model.js";
import Redis from "ioredis";
import rateLimitter from "./middleware/ratelimit.js";
import sendEmail from "./lib/sendEmail.js";
import emailQueue from "./queue.js";
dns.setServers(["8.8.8.8", "1.1.1.1", "0.0.0.0"]);

dotenv.config();

const port = process.env.PORT || 5000;

const app = express();

export const redis = new Redis(process.env.REDIS_URL);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

app.get("/", (req, res) => {
  return res.status(200).json({ message: `Hello from redis ${process.env.SERVER_NAME}` });
});

app.post("/create", async (req, res) => {
  const { name, email, password } = req.body;
  await redis.del("users:all");
  const newUser = new User({ name, email, password });

  await emailQueue.add("sendEmail", { email });

  
  await newUser
    .save()
    .then((savedUser) => {
      return res
        .status(201)
        .json({ message: "User created successfully", user: savedUser });
    })
    .catch((err) => {
      console.error("❌ Error creating user:", err);
      return res.status(500).json({ message: "Error creating user" });
    });
});

app.get("/get",rateLimitter, async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({ users });
  } catch (err) {
    console.error("❌ Error fetching users:", err);
    return res.status(500).json({ message: "Error fetching users" });
  }
});

app.get("/get-with-redis", async (req, res) => {
  try {
    const cached = await redis.get("users:all");

    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const users = await User.find({});

    // Cache data
    await redis.set("users:all", JSON.stringify(users));

    return res.json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.post("/send-otp", async (req, res) => {
  const { email } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await redis.set(`otp:${email}`, otp, "EX", 300);
  console.log(`OTP for ${email}: ${otp}`);
  return res.status(200).json({ message: "OTP sent successfully" });
});



app.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;
  const cachedOtp = await redis.get(`otp:${email}`);
  if (cachedOtp == otp) {
    await redis.del(`otp:${email}`);
    return res.status(200).json({ message: "OTP verified successfully" });
  }
    else {
    return res.status(400).json({ message: "Invalid OTP" });
  }
});
// npm install ioredis

app.listen(port, () => {
  // Call the connectDb function to establish a connection to MongoDB
  console.log(`Server is running on port ${port}`);
});

// docker build -t test .(path to docker file)
