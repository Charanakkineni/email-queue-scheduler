const cron = require("node-cron");
const { Queue } = require("bullmq");
const db = require("../model");
const { connection } = require("../utils/queue");

const EmailQueue = db.EmailQueue;
const emailQueue = new Queue("outlook-email-queue", { connection });

// Run every 1 minute
cron.schedule("* * * * *", async () => {
  console.log("📌 CRON: Queueing pending emails...");

  try {
    const jobs = await EmailQueue.findAll({
      where: { status: "PENDING" },
      limit: 50,
      order: [["created_at", "ASC"]],
    });

    for (const job of jobs) {
      await emailQueue.add("outlook-send", { queueId: job.id });

      job.status = "QUEUED";
      await job.save();
    }
  } catch (err) {
    console.log("CRON ERROR:", err);
  }
});
