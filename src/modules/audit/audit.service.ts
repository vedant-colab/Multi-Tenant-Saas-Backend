import { AuditLog } from "./audit.model";

interface AuditInput {
  tenantId: string;
  actorId: string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export async function writeAuditLog(input: AuditInput) {
  // Fire-and-forget (do NOT block request)
  AuditLog.create(input).catch(() => {
    // Intentionally swallow errors
    // Audit logs should never break business flow
  });
}
