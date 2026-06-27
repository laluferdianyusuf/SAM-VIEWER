import express from "express";
import LocationController from "../controllers/locationController";
import { authentication, isAdmin } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.post(
  "/location/create",
  authentication,
  isAdmin,
  validate(schemas.createLocation),
  LocationController.createLocation
);
router.get("/location/get", authentication, LocationController.getAllLocation);
router.put(
  "/location/update/:id",
  authentication,
  isAdmin,
  validate(schemas.locationIdParam),
  LocationController.updateLocation
);
router.delete(
  "/location/delete/:id",
  authentication,
  isAdmin,
  validate(schemas.locationIdParam),
  LocationController.deleteLocation
);

export default router;
