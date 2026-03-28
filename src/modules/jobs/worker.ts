import logger from "../../config/logger"
import { processAuditLog } from "../audit/audit.processor"
import { processUsageIncrement } from "../tenantUsage/usage.processor"
import type { BaseJob } from "./jobs.types"
import Redis from "ioredis"
import { z } from "zod";
import { env } from "../../config/env"

const QUEUE_KEY = `jobs:default`
const DLQ_KEY = `jobs:failed`


const redis = new Redis(env.REDIS_URL, {
    retryStrategy(times) {
        const delay = Math.min(times * 100, 2000);
        logger.warn(`Redis reconnect attempt #${times}`);
        return delay;
    },
});

redis.on("connect", () => {
    logger.info("Redis connected");
});

redis.on("error", (err) => {
  logger.error({ err }, "Redis error")
})

async function processJob(job: BaseJob) {
    switch (job.type) {
        case 'AUDIT_LOG':
            await processAuditLog(job.payload)
            break
        case 'USAGE_INCREMENT':
            await processUsageIncrement(job.payload)
            break
        default:
            throw new Error("Unkown job type")
    }
}

export async function startWorker() {
    logger.info("Worker started")

    while (true) {
        console.log("Inside worker")
        const result = await redis.brpop(QUEUE_KEY, 0)
        if (!result) continue

        const job: BaseJob = JSON.parse(result[1])

        try {
            await processJob(job)
        } catch (err) {
            job.attempts++
            if (job.attempts >= job.maxAttempts) {
                await redis.lpush(DLQ_KEY, JSON.stringify(job))
                logger.warn(`Job moved to DLQ: ${job.id}`)
            } else {
                await redis.lpush(QUEUE_KEY, JSON.stringify(job))
            }
        }


    }
}

startWorker()