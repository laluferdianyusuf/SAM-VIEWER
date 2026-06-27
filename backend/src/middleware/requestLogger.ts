import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - start;
    logger.info(
      {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
      },
      "HTTP request"
    );
  });

  next();
}

export default requestLogger;
