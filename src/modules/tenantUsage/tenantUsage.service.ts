import { TenantUsage } from "./tenantUsage.model";


export async function getUsage(tenantId : string, feature : string){
    const doc = await TenantUsage.findOne({tenantId, feature}).lean()
    return doc?.used ?? 0
}


export async function incrementUsage(tenantId : string, feature : string, amount = 1){
    await TenantUsage.findOneAndUpdate(
        {tenantId, feature},
        {$inc : {used : amount}},
        {upsert : true, new : true}
    );
}

export async function decrementUsage(
    tenantId : string,
    feature : string,
    amount = 1
) {
    await TenantUsage.findOneAndUpdate(
        {tenantId, feature},
        {$inc : {used : -amount}}   
    );
}