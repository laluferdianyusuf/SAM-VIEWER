import express from "express";
import * as UserController from "../controllers/userController";
import { authentication, isAdmin } from "../middleware/auth";
import { validate, schemas } from "../middleware/validate";

const router = express.Router();

router.post("/login/user", validate(schemas.login), UserController.login);
router.post(
  "/register/user",
  authentication,
  isAdmin,
  validate(schemas.register),
  UserController.createUser
);
router.get(
  "/getAll/user",
  authentication,
  isAdmin,
  validate(schemas.paginationQuery),
  UserController.getAllUser
);
router.put(
  "/update/user/:userId",
  authentication,
  isAdmin,
  UserController.updateUser
);
router.delete(
  "/delete/user/:userId",
  authentication,
  isAdmin,
  UserController.deleteUser
);
router.get("/current/user", authentication, UserController.currentUser);
router.post("/logout", authentication, UserController.logout);

export default router;
