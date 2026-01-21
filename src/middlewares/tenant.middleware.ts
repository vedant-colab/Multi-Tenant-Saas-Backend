import type { Request, Response, NextFunction } from "express";
import { Membership } from "../modules/memberships/membership.model";
import { Organization } from "../modules/organizations/organization.model";

export async function tenantMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const orgId = req.headers["x-org-id"] as string;
  if (!orgId) {
    return res.status(400).json({ message: "Organization header missing" });
  }

  const membership = await Membership.findOne({
    userId: req.user!._id,
    organizationId: orgId
  });

  if (!membership) {
    return res.status(403).json({ message: "Access denied" });
  }

  const org = await Organization.findById(orgId).lean();
  if (!org) {
    return res.status(404).json({ message: "Organization not found" });
  }

  req.tenant = {
    id: orgId,
    role: membership.role,
    plan: org.plan
  };

  next();
}