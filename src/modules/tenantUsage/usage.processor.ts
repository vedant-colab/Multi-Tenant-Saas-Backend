import { incrementUsage } from "./tenantUsage.service"


export async function processUsageIncrement(payload: {
  tenantId: string
  feature: string
}) {
  await incrementUsage(payload.tenantId, payload.feature)
}