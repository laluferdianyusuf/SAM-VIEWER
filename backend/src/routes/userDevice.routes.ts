import express from "express";
import UserDeviceController from "../controllers/userDeviceController";
import { authentication, isAdmin } from "../middleware/auth";

const router = express.Router();

router.post(
  "/user-device/assign",
  authentication,
  isAdmin,
  UserDeviceController.assignDeviceToUser
);
router.get(
  "/user-device/get/device/:userId",
  authentication,
  isAdmin,
  UserDeviceController.getDevicesByUser
);
router.get(
  "/user-device/get/accessible/device",
  authentication,
  UserDeviceController.accessibleDevices
);
router.delete(
  "/user-device/delete",
  authentication,
  isAdmin,
  UserDeviceController.removeDeviceFromUser
);
router.get(
  "/user-device/get/user/:deviceId",
  authentication,
  isAdmin,
  UserDeviceController.getUsersByDevice
);

export default router;
