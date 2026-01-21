import { PLAN_LIMITS } from "../../config/plans";
import { writeAuditLog } from "../audit/audit.service";
import { Project } from "./project.model";

export async function createProject(
  tenantId: string,
  userId: string,
  plan: "FREE" | "PRO",
  name: string,
  reqMeta?: { ip?: string; userAgent?: string }
) {
  // 1️⃣ Enforce plan quota
  const limit = PLAN_LIMITS[plan].maxProjects;

  const currentCount = await Project.countDocuments({
    tenantId,
    deletedAt: { $exists: false }
  });

  if (currentCount >= limit) {
    throw new Error("Project limit reached for current plan");
  }

  // 2️⃣ Create project
  const project = await Project.create({
    name,
    tenantId,
    createdBy: userId
  });

  // 3️⃣ Audit log (non-blocking)
  writeAuditLog({
    tenantId,
    actorId: userId,
    action: "CREATE_PROJECT",
    resource: "PROJECT",
    resourceId: project._id.toString(),
    metadata: {
      name,
      plan
    },
    ipAddress: reqMeta?.ip,
    userAgent: reqMeta?.userAgent
  });

  return project;
}
export async function listProjects(tenantId: string) {
  return Project.find({
    tenantId,
    deletedAt: { $exists: false }
  }).lean();
}
