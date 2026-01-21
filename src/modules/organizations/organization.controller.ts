import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import * as service from "./organization.service";

export const createOrganization = asyncHandler(
  async (req: Request, res: Response) => {
    const { name } = req.body;
    const org = await service.createOrganization(
      req.user!._id.toString(),
      name
    );
    res.status(201).json(org);
  }
);
