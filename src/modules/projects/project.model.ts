import { Schema, model, Types } from "mongoose";

export interface IProject {
  name: string;
  tenantId: Types.ObjectId;
  createdBy: Types.ObjectId;
  deletedAt?: Date;
}

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    tenantId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    deletedAt: { type: Date }
  },
  { timestamps: true }
);

projectSchema.index({ tenantId: 1, createdAt: -1 });

export const Project = model<IProject>("Project", projectSchema);
