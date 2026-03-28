import { AuditLog } from "../../modules/audit/audit.model"

export async function processAuditLog(payload: any) {
  await AuditLog.create(payload)
}