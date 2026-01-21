import { Router } from "express";
import * as controller from "./auth.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/signup", controller.signup);
router.post("/login", controller.login);
router.post("/logout", authMiddleware, controller.logout);
router.post("/refresh", controller.refresh);
router.get("/me", authMiddleware, controller.me);

export default router;
