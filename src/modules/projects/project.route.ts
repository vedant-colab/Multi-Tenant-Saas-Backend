import { Router } from "express";
import { createProject, deleteProject, listProjects } from "./project.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { tenantMiddleware } from "../../middlewares/tenant.middleware";
import { requireRole } from "../../middlewares/rbac.middleware";
import { rateLimitPerTenant } from "../../middlewares/rateLimit.middleware";

const router = Router();

router.post(
  "/",
  authMiddleware,
  tenantMiddleware,
  rateLimitPerTenant,
  requireRole(["OWNER", "ADMIN"]),
  createProject
);

router.get(
  "/",
  authMiddleware,
  tenantMiddleware,
  rateLimitPerTenant,
  listProjects
);

router.delete(
  "/",
  authMiddleware,
  tenantMiddleware,
  rateLimitPerTenant,
  deleteProject
);

export default router;
