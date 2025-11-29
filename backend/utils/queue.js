const { Queue } = require("bullmq");
const Redis = require("ioredis");
require("dotenv").config();

const connection = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
});

connection.on("error", err => {
  console.error("Redis Connection Error:", err.message);
});

connection.on("ready", () => {
  console.log("Redis connection ready!");
});

const emailQueue = new Queue("outlook-email-queue", {
  connection,
});

module.exports = { emailQueue, connection };
