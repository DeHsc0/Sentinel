
import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

export const monitorQueue = new Queue("onchain-monitor", { connection });

export const notificationQueue = new Queue("notifications", { connection });