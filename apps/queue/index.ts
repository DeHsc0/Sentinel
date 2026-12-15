
import { Queue } from "bullmq";
import IORedis from "ioredis";

export const connection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

export const monitorQueue = new Queue("onchain-monitor", { connection });

export const notificationQueue = new Queue("notifications", { connection  ,   defaultJobOptions: {
    
  attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
  
  },});

export const storeChatQueue = new Queue("store-chat", { connection  ,   defaultJobOptions: {
    
  attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
  
  },});

