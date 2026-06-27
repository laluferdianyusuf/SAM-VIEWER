import express from "express";
import LogsController from "../controllers/logController";
import { authentication, isAdmin } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.get(
  "/logs/get",
  authentication,
  isAdmin,
  validate(schemas.paginationQuery),
  LogsController.getAllLogs
);

export default router;
