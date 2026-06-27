import express from "express";
import * as DeviceController from "../controllers/deviceController";
import { authentication, isAdmin } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.post("/add/device", authentication, isAdmin, DeviceController.addDevice);
router.put(
  "/update/device/:deviceId",
  authentication,
  isAdmin,
  DeviceController.updateDevice
);
router.get("/getAll/device", authentication, DeviceController.getAllDevice);
router.delete(
  "/delete/device/:samId",
  authentication,
  isAdmin,
  DeviceController.deleteDevice
);
router.get(
  "/system/info",
  authentication,
  isAdmin,
  DeviceController.getSystemInfo
);

router.get(
  "/calibration/:samId",
  authentication,
  validate(schemas.calibrationSam),
  DeviceController.getSpeedCalibration
);
router.post(
  "/calibration/preview",
  authentication,
  validate(schemas.calibrationPreview),
  DeviceController.previewSpeedCalibration
);
router.put(
  "/calibration/:samId",
  authentication,
  isAdmin,
  validate(schemas.calibrationUpdate),
  DeviceController.updateSpeedCalibration
);
router.delete(
  "/calibration/:samId",
  authentication,
  isAdmin,
  validate(schemas.calibrationSam),
  DeviceController.resetSpeedCalibration
);

export default router;