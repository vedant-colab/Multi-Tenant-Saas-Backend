import Redis from "ioredis";
import { env } from "./env";
import logger from "./logger";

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
  logger.error({ err }, "Redis connection error");
});

export default redis;
