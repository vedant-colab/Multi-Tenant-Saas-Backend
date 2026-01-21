import type { Request, Response } from "express";
import * as service from "./auth.service";
import { asyncHandler } from "../../utils/asyncHandler";
import { signupSchema, loginSchema } from "./auth.validator";

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const body = signupSchema.parse(req.body);
  const tokens = await service.signup(body.email, body.password);
  res.status(201).json(tokens);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const body = loginSchema.parse(req.body);
  const tokens = await service.login(body.email, body.password);
  res.json(tokens);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await service.logout(req.user!._id.toString());
  res.status(204).send();
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json(req.user);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token required" });
  }

  const tokens = await service.refreshTokens(refreshToken);
  res.json(tokens);
});
