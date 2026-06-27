import express from "express";
import EmailController from "../controllers/emailController";
import { authentication, isAdmin } from "../middleware/auth";

const router = express.Router();

router.post("/email/create", authentication, isAdmin, EmailController.createEmail);
router.get("/emails/get", authentication, isAdmin, EmailController.getEmails);
router.get(
  "/email/get/:emailName",
  authentication,
  isAdmin,
  EmailController.getEmailByEmail
);
router.put(
  "/email/update/:id",
  authentication,
  isAdmin,
  EmailController.updateEmail
);
router.delete(
  "/email/delete/:id",
  authentication,
  isAdmin,
  EmailController.deleteEmail
);

export default router;
