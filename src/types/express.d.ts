import { IUser } from "../modules/auth/auth.model";
import type { PlanType } from "../modules/organizations/organization.model";

declare global {
    namespace Express {
        interface Request {
            user?: Pick<IUser, "_id" | "email">;
            tenant?: {
                id: string;
                role: 'OWNER' | 'ADMIN' | 'MEMBER';
                plan : PlanType;
            };
        }
    }
}
