import type { Request, Response, NextFunction } from "express";
import logger from "../config/logger";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  logger.error(err);
  res.status(400).json({ message: err.message || "Something went wrong" });
}
