import express from "express";
import * as DataController from "../controllers/dataController";
import upload from "../utils/fileUploads";
import { authentication } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.post(
  "/create/video/:samId",
  authentication,
  upload.single("video"),
  DataController.createVideo
);
router.get(
  "/get/speed/category",
  authentication,
  DataController.getSpeedByCategory
);
router.get("/filter/data/:samId", authentication, DataController.filterData);
router.get(
  "/all/data/:samId",
  authentication,
  validate(schemas.dataBySam),
  DataController.getAllData
);
router.get(
  "/get/all-data/filters",
  authentication,
  DataController.getTrafficByFilter
);
router.get("/get/summary", authentication, DataController.getSummaryData);

export default router;
