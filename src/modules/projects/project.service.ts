import { PLAN_LIMITS } from "../../config/plans";
import { writeAuditLog } from "../audit/audit.service";
import { enqueueJob } from "../jobs/queue";
import { decrementUsage, getUsage, incrementUsage } from "../tenantUsage/tenantUsage.service";
import { Project } from "./project.model";

export async function createProject(
  tenantId: string,
  userId: string,
  plan: "FREE" | "PRO",
  name: string,
  reqMeta?: { ip?: string; userAgent?: string }
) {

  const limit = PLAN_LIMITS[plan].maxProjects;
  const used = await getUsage(tenantId, "PROJECTS")

  if (used >= limit){
    throw new Error("Project limit reached for current plant");
  }

  const project = await Project.create({
    name,
    tenantId,
    createdBy: userId
  });

  await incrementUsage(tenantId, "PROJECTS")

  enqueueJob("AUDIT_LOG",{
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
  },3 )
  // writeAuditLog({
  //   tenantId,
  //   actorId: userId,
  //   action: "CREATE_PROJECT",
  //   resource: "PROJECT",
  //   resourceId: project._id.toString(),
  //   metadata: {
  //     name,
  //     plan
  //   },
  //   ipAddress: reqMeta?.ip,
  //   userAgent: reqMeta?.userAgent
  // });

  return project;
}
export async function listProjects(tenantId: string) {
  return Project.find({
    tenantId,
    deletedAt: { $exists: false }
  }).lean();
}


export async function deleteProject(
  tenantId: string,
  projectId: string
) {
  const project = await Project.findOneAndUpdate(
    { _id: projectId, tenantId, deletedAt: { $exists: false } },
    { deletedAt: new Date() },
    { new: true }
  );

  if (!project) {
    throw new Error("Project not found");
  }

  await decrementUsage(tenantId, "PROJECTS");

  return project;
}