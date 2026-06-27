import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    status: false,
    status_code: 404,
    message: "Not found",
  });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (
    err.message === "CORS blocked" ||
    err.message === "Socket.IO CORS blocked"
  ) {
    res.status(403).json({
      status: false,
      status_code: 403,
      message: "Origin not allowed",
    });
    return;
  }

  if (err.name === "MulterError") {
    res.status(400).json({
      status: false,
      status_code: 400,
      message: err.message,
    });
    return;
  }

  if (err.message?.includes("Only video files are allowed")) {
    res.status(400).json({
      status: false,
      status_code: 400,
      message: err.message,
    });
    return;
  }

  logger.error({ err }, "Unhandled error");
  res.status(500).json({
    status: false,
    status_code: 500,
    message: "Internal server error",
  });
}
