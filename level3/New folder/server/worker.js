import { Worker } from "bullmq";
import Redis from "ioredis";
import sendEmail from "./lib/sendEmail.js";

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "emailQueue",
  async (job) => {
    console.log("Processing job:", job.id);
    const email = job.data.email;
    await sendEmail(email);
    console.log(`Email sent to ${email} successfully!`);
  },
  { connection },
);

//aalg se node worker.js run karna hai to wo email bhejega jab bhi koi job add hoga emailQueue me.
