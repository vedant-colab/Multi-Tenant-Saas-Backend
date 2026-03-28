import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import * as service from "./project.service";

export const createProject = asyncHandler(
    async (req: Request, res: Response) => {
        const project = await service.createProject(
            req.tenant!.id,
            req.user!._id.toString(),
            req.tenant!.plan,
            req.body.name,
            {
                ip: req.ip,
                userAgent: req.headers["user-agent"]
            }
        );

        res.status(201).json(project);
    }
);

export const listProjects = asyncHandler(
    async (req: Request, res: Response) => {
        const projects = await service.listProjects(req.tenant!.id);
        res.json(projects);
    }
);

export const deleteProject = asyncHandler(
    async (req: Request, res: Response) => {
        const projectId = req.body.projectId
        const project = await service.deleteProject(
            req.tenant!.id,
            projectId
        );

        res.status(201).json(project);
    }
);
