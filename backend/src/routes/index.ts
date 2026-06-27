import express from "express";
import userRoutes from "./user.routes";
import deviceRoutes from "./device.routes";
import dataRoutes from "./data.routes";
import raspiRoutes from "./raspi.routes";
import scheduleRoutes from "./schedule.routes";
import emailRoutes from "./email.routes";
import logRoutes from "./log.routes";
import locationRoutes from "./location.routes";
import userDeviceRoutes from "./userDevice.routes";
import healthRoutes from "./health.routes";

const router = express.Router();

router.use(healthRoutes);
router.use("/api/v1", userRoutes);
router.use("/api/v2", deviceRoutes);
router.use("/api/v3", dataRoutes);
router.use("/api/v4", raspiRoutes);
router.use("/api/v5", scheduleRoutes);
router.use("/api/v6", emailRoutes);
router.use("/api/v7", logRoutes);
router.use("/api/v8", locationRoutes);
router.use("/api/v9", userDeviceRoutes);

export default router;
