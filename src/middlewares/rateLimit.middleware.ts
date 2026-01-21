import type { Request, Response, NextFunction } from "express";
import redis from "../config/redis";

const WINDOW_SIZE = 60; // seconds
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 100);

export async function rateLimitPerTenant(
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (!req.tenant) {
        return res.status(500).json({ message: "Tenant context missing" });
    }

    const tenantId = req.tenant.id;
    const currentWindow = Math.floor(Date.now() / 1000 / WINDOW_SIZE);
    const key = `rate_limit:${tenantId}:${currentWindow}`;

    const currentCount = await redis.incr(key);

    if (currentCount === 1) {
        await redis.expire(key, WINDOW_SIZE);
    }
    res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
    res.setHeader(
        "X-RateLimit-Remaining",
        Math.max(0, MAX_REQUESTS - currentCount)
    );

    if (currentCount > MAX_REQUESTS) {
        res.setHeader("Retry-After", WINDOW_SIZE);
        return res.status(429).json({
            message: "Rate limit exceeded. Try again later."
        });
    }



    if (currentCount > MAX_REQUESTS) {
        return res.status(429).json({
            message: "Rate limit exceeded. Try again later."
        });
    }

    next();
}
