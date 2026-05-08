import { Router } from "express";
import { getCaptcha, login, register } from "../controllers/authController.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/captcha", getCaptcha);

export default router;
