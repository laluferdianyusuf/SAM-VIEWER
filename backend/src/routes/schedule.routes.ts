import express from "express";
import * as ScheduleController from "../controllers/scheduleController";
import { authentication } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.post(
  "/schedule/generate",
  authentication,
  validate(schemas.createSchedule),
  ScheduleController.createSchedule
);
router.put(
  "/schedule/stop",
  authentication,
  validate(schemas.stopSchedule),
  ScheduleController.stopSchedule
);
router.get("/schedule/get", authentication, ScheduleController.getAllSchedules);
router.get("/schedule/load", authentication, ScheduleController.loadSchedules);
router.get(
  "/schedule/active",
  authentication,
  ScheduleController.listActiveSchedules
);

export default router;
