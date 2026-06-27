import express from "express";
import RaspiController from "../controllers/raspiController";
import { authentication } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.get("/raspi/:samId/connect", authentication, RaspiController.connect);
router.get("/raspi/:samId/collect", authentication, RaspiController.collect);
router.post(
  "/raspi/:samId/configure",
  authentication,
  validate(schemas.configureRaspi),
  RaspiController.configure
);
router.get("/raspi/:samId/config", authentication, RaspiController.getConfig);
router.get(
  "/raspi/:samId/json",
  authentication,
  RaspiController.getAllFileJson
);
router.get(
  "/raspi/:samId/json/filename",
  authentication,
  RaspiController.getFileJson
);

export default router;
