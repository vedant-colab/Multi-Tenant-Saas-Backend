import { Schema, model, Types } from "mongoose";

export type Role = "OWNER" | "ADMIN" | "MEMBER";

export interface IMembership {
  userId: Types.ObjectId;
  organizationId: Types.ObjectId;
  role: Role;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    role: {
      type: String,
      enum: ["OWNER", "ADMIN", "MEMBER"],
      required: true
    }
  },
  { timestamps: true }
);

membershipSchema.index({ userId: 1, organizationId: 1 }, { unique: true });

export const Membership = model<IMembership>(
  "Membership",
  membershipSchema
);
