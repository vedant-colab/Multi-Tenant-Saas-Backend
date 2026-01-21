import { Organization } from "./organization.model";
import { Membership } from "../memberships/membership.model";
import mongoose from "mongoose";

export async function createOrganization(
  userId: string,
  name: string
) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const org = await Organization.create(
      [{ name, ownerId: userId }],
      { session }
    );

    await Membership.create(
      [
        {
          userId,
          organizationId: org[0]._id,
          role: "OWNER"
        }
      ],
      { session }
    );

    await session.commitTransaction();
    return org[0];
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}
