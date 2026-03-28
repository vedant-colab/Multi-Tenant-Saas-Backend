export type JobType = "AUDIT_LOG" | "USAGE_INCREMENT"

export interface BaseJob<T = any> {
    id : string;
    type : JobType;
    payload : T,
    attempts : number;
    maxAttempts : number;
    createdAt : number;
}