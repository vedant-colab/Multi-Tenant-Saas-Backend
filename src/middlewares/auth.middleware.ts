import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { validateJwt } from "../utils/jwt";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: "Unauthorized" });

  const token = header.split(" ")[1];
  if(!validateJwt(token, env.JWT_ACCESS_SECRET)){
    return res.status(401).json({message : "Unauthorized"})
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as any;
    req.user = { _id: payload.userId, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}
