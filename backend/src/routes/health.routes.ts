import express from "express";
import prisma from "../lib/prisma";

const router = express.Router();

router.get("/health", (_req, res) => {
  res.status(200).json({
    status: true,
    status_code: 200,
    message: "OK",
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    },
  });
});

router.get("/health/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: true,
      status_code: 200,
      message: "Ready",
      data: {
        database: "connected",
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    res.status(503).json({
      status: false,
      status_code: 503,
      message: "Service unavailable",
      data: {
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
