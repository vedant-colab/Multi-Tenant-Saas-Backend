import type { Request, Response, NextFunction } from "express";

export function requireRole(allowedRoles: Array<"OWNER" | "ADMIN" | "MEMBER">) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.tenant) {
      return res.status(500).json({ message: "Tenant context missing" });
    }

    if (!allowedRoles.includes(req.tenant.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    next();
  };
}
