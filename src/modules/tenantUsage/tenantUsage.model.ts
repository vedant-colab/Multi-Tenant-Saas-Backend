import mongoose, {Schema, Document} from 'mongoose';


export type UsageFeature = "PROJECTS";

export interface TenantUsageDoc extends Document {
    tenantId : string;
    used : number;
    feature : UsageFeature;
    updatedAt : Date
}

const tenantUsageSchema = new Schema<TenantUsageDoc>(
    {
        tenantId : {type : String, required : true, index : true},
        feature : {type : String, required : true},
        used : {type : Number, default : 0},
    },
    {timestamps : {createdAt : false, updatedAt : true}}
)


tenantUsageSchema.index({ tenantId: 1, feature: 1 }, { unique: true });

export const TenantUsage = mongoose.model<TenantUsageDoc>(
  "TenantUsage",
  tenantUsageSchema
);