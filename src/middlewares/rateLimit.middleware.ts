import type { Request, Response, NextFunction } from "express";
import redis from "../config/redis";
import { PLAN_LIMITS } from "../config/plans";
import type { PlanType } from "../modules/organizations/organization.model";
import logger from "../config/logger";

const WINDOW_SIZE = 60; // seconds
// const MAX_REQUESTS = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 100);

export async function rateLimitPerTenant(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        if (!req.tenant) {
            return res.status(500).json({ message: "Tenant context missing" });
        }
        const plan = req.tenant.plan as PlanType
        const MAX_REQUESTS = PLAN_LIMITS[plan].rateLimitPerMinute
        const tenantId = req.tenant.id;
        const currentWindow = Math.floor(Date.now() / 1000 / WINDOW_SIZE);
        const key = `rate:tenant:${tenantId}:${currentWindow}`;

        let currentCount: number;
        try {
            currentCount = await redis.incr(key)
            if (currentCount === 1) {
                await redis.expire(key, WINDOW_SIZE);
            }
        } catch (err) {
            return next()
        }


        res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
        res.setHeader(
            "X-RateLimit-Remaining",
            Math.max(0, MAX_REQUESTS - currentCount)
        );

        if (currentCount > MAX_REQUESTS) {
            logger.warn({ tenantId, plan }, "tenant throttled")
            const nowSec = Math.floor(Date.now() / 1000)
            const resetAt = (currentWindow + 1) * WINDOW_SIZE
            const retryAfter = resetAt - nowSec
            res.setHeader("X-RateLimit-Reset", resetAt)
            res.setHeader("Retry-After", retryAfter);
            return res.status(429).json({
                message: "Rate limit exceeded. Try again later."
            });
        }

        next();
    } catch (error) {
        logger.error(error)
        next()
    }
}
