import { Schema, model, Types } from "mongoose";

export type PlanType = "FREE" | "PRO";

export interface IOrganization {
  name: string;
  ownerId: Types.ObjectId;
  plan: PlanType;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true },
    ownerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    plan: {
      type: String,
      enum: ["FREE", "PRO"],
      default: "FREE"
    }
  },
  { timestamps: true }
);

export const Organization = model<IOrganization>(
  "Organization",
  organizationSchema
);
