import logger from "../../config/logger";
import redis from "../../config/redis";
import type { BaseJob } from "./jobs.types";
import {randomUUID} from 'crypto'

const QUEUE_KEY = `jobs:default`

export async function enqueueJob<T>(
    type : BaseJob<T>["type"],
    payload : T,
    maxAttempts = 3
) {
 try {
    const job: BaseJob<T> = {
        id : randomUUID(),
        type,
        payload,
        attempts : 0,
        maxAttempts,
        createdAt : Date.now()
    }
    await redis.lpush(QUEUE_KEY, JSON.stringify(job))
 } catch(error : any){
    logger.error(error)
 } 
}